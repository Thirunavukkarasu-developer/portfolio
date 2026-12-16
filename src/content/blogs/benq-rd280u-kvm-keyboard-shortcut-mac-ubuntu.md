---
title: "Switch a BenQ RD280U Monitor Between a MacBook and an Ubuntu Laptop with One Keyboard Shortcut"
publishedDate: 2026-12-16
draft: false
authors:
- thiruna
description: "Stop reaching for the monitor's buttons. Use DDC/CI (m1ddc on macOS, ddcutil on Ubuntu) plus Hammerspoon and GNOME custom shortcuts to switch the BenQ RD280U input and its built-in KVM between two laptops with Ctrl+Esc, plus a sharp, low-latency remote desktop from the Mac to Ubuntu over Tailscale."
popularTags: macOS, Ubuntu, Developer Productivity
---

I work on two laptops every day: a **MacBook Pro (Apple Silicon)** and an **HP laptop running Ubuntu**. Both are plugged into one **BenQ RD280U** programming monitor. The monitor has a built-in **KVM switch**, so one keyboard and mouse follow whichever laptop is on screen.

The problem is how you switch. You reach under the monitor, press the control button, open the input menu, pick the input, and confirm. Doing that dozens of times a day breaks your focus.

This post shows how I made it a single key combo, **`Ctrl + Esc`**, on both laptops:

- Press `Ctrl + Esc` on the **Mac** and the monitor, keyboard and mouse move to the **HP**.
- Press `Ctrl + Esc` on the **HP** and they move back to the **Mac**.

No extra hardware, no paid apps. It needs two small shell scripts and a hotkey on each machine.

---

## How it works: DDC/CI

Most modern monitors support **DDC/CI** (Display Data Channel / Command Interface). It lets a computer send commands to the monitor over the video cable: brightness, contrast, and, most usefully here, **input source**.

The input source is VCP feature code **`0x60`**. Each input has a numeric value:

| Input on the RD280U | Decimal | Hex    | Connected to |
|---------------------|---------|--------|--------------|
| USB-C               | 19      | `0x13` | MacBook Pro  |
| HDMI                | 17      | `0x11` | HP (Ubuntu)  |
| DisplayPort         | 15      | `0x0F` | —            |

> These are the values **my** RD280U reports. Check yours with the discovery commands in the [Find your own input codes](#find-your-own-input-codes) section before you copy the numbers.

The RD280U's KVM is tied to the input source. When the input changes, the USB upstream (keyboard and mouse) moves with it. So one DDC command switches the screen **and** the peripherals.

The trick: a laptop can only send DDC commands while it's connected to the monitor, and the shortcut is pressed on the laptop that **currently has** the screen and keyboard. So each machine only ever needs to do one thing: **hand the monitor to the other laptop.** (The Mac side has one extra step, waking the HP's screen over SSH. [Section 1.2](#12-the-catch-a-blank-hp-screen) explains why.)

```
 MacBook (USB-C, 0x13)                        HP Ubuntu (HDMI, 0x11)
 ┌──────────────────────┐   Ctrl+Esc on Mac   ┌──────────────────────┐
 │ switch-to-hp.sh      │ ──────────────────▶ │                      │
 │ 1. ssh: wake HP      │                     │ switch-to-mac.sh     │
 │ 2. m1ddc input 17    │ ◀────────────────── │ (ddcutil setvcp 60   │
 └──────────────────────┘   Ctrl+Esc on HP    │   0x13)              │
                                              └──────────────────────┘
```

---

## Folder layout

I keep everything in `~/benq-kvm/` on both machines:

```
~/benq-kvm/
├── switch-to-hp.sh     # macOS: hand the monitor to the HP
├── switch-to-mac.sh    # Ubuntu: hand the monitor to the Mac
└── hotkey.log          # written by Hammerspoon (Mac only), handy for debugging
```

---

## Part 1: macOS (Apple Silicon)

### 1.1 Install `m1ddc`

The older `ddcctl` doesn't work on Apple Silicon. [`m1ddc`](https://github.com/waydabber/m1ddc) does:

```bash
brew install m1ddc
```

Check that it can see the monitor and read its current input:

```bash
m1ddc display list
# [1] BenQ RD280U (628BC6CF-...)
# [2] Unknown Display (...)        <- the built-in screen

m1ddc display 1 get input
# 19        <- USB-C, i.e. the Mac

m1ddc display 1 get luminance
# 10        <- if this returns a number, DDC/CI works
```

> If nothing comes back, enable **DDC/CI** in the monitor's on-screen menu (usually under *System*).

### 1.2 The catch: a blank HP screen

My first version of the Mac script was a single `m1ddc set input 17`. It worked, until the HP had been idle for a few minutes. Then pressing the shortcut did nothing.

Here's what was happening. I polled the monitor's input every 1.5 seconds after switching while the HP's screen was off:

```
Writing 17
t+1s input=17     <- switched to HDMI…
t+3s input=17
t+4s input=17
t+6s input=15     <- no signal, monitor tries DisplayPort
t+7s input=DDC communication failure: no valid reply
t+9s input=19     <- and falls back to the Mac (USB-C)
```

When Ubuntu blanks the screen (idle or locked), the HP stops sending a signal over HDMI. The monitor sees an input with no signal, and its auto input selection moves on to the next input that has one: the Mac. From the Mac it looks as if nothing happened.

The fix: **wake the HP's display first, then switch.** The HP is still running while the screen is blank, so the Mac can reach it over SSH and ask GNOME to turn the display back on.

This needs **key-based SSH** from the Mac to the HP (no password prompt, since a hotkey can't type one), with a host alias in `~/.ssh/config`:

```
# ~/.ssh/config on the Mac
Host hp-laptop
    HostName 192.168.1.50      # the HP's IP or hostname
    User your-ubuntu-user
```

```bash
ssh-copy-id hp-laptop          # one-time: install your public key on the HP
ssh -o BatchMode=yes hp-laptop true && echo "key login OK"
```

### 1.3 The Mac script: `switch-to-hp.sh`

```bash
#!/bin/bash
# macOS (Apple Silicon): switch the BenQ RD280U to the HP laptop's input.
# KVM follows the input, so keyboard/mouse move to the HP too.
# Input codes (VCP 0x60): Mac port reads 19 (0x13). HP_INPUT is the HP's port:
#   HDMI = 17 (0x11), DisplayPort = 15 (0x0F), USB-C often 27 (0x1B)
#
# If the HP's screen is blanked (idle/locked), its HDMI sends no signal and the
# monitor's auto-input jumps straight back to the Mac. So we first wake the HP's
# display over SSH, wait for the HDMI signal, then switch.
HP_INPUT="${HP_INPUT:-17}"
HP_SSH="${HP_SSH:-hp-laptop}"    # SSH host alias of the HP (key-based login)
M1DDC=/opt/homebrew/bin/m1ddc
DISPLAY_ID=$($M1DDC display list | awk -F'[][]' '/RD280U/{print $2; exit}')
DISPLAY_ID="${DISPLAY_ID:-1}"

# 1. Wake the HP's display (GNOME/Mutter). Fails fast if the HP is suspended/offline.
WAS_ASLEEP=$(ssh -o BatchMode=yes -o ConnectTimeout=2 "$HP_SSH" '
  export DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus
  DC="org.gnome.Mutter.DisplayConfig /org/gnome/Mutter/DisplayConfig org.gnome.Mutter.DisplayConfig"
  mode=$(busctl --user get-property $DC PowerSaveMode | awk "{print \$2}")
  busctl --user set-property $DC PowerSaveMode i 0
  echo "$mode"' 2>/dev/null)

if [ -z "$WAS_ASLEEP" ]; then
  echo "HP not reachable over SSH (suspended or offline) - switching anyway"
elif [ "$WAS_ASLEEP" != "0" ]; then
  echo "HP display was off - woke it, waiting for HDMI signal"
  sleep 2
fi

# 2. Switch the monitor (and KVM) to the HP.
$M1DDC display "$DISPLAY_ID" set input "$HP_INPUT"
```

Line by line:

- **`HP_INPUT="${HP_INPUT:-17}"`**: the input the HP is plugged into (HDMI = 17). The `${VAR:-default}` form lets you override it without editing the file, for example `HP_INPUT=15 ./switch-to-hp.sh` if you move the HP to DisplayPort.
- **`HP_SSH="${HP_SSH:-hp-laptop}"`**: the SSH alias from `~/.ssh/config`. Change it to match yours.
- **`M1DDC=/opt/homebrew/bin/m1ddc`**: an absolute path. Hotkey daemons don't load your shell's `PATH`, so a bare `m1ddc` would fail when the hotkey runs it.
- **`DISPLAY_ID=...`**: looks up the RD280U by name in `m1ddc display list` instead of hard-coding `1`. Display numbers can change when you plug in another screen or the lid is closed. The `awk -F'[][]'` splits on square brackets, so `[1] BenQ RD280U` gives `1`. If the lookup fails, it falls back to display 1.
- **`ssh -o BatchMode=yes -o ConnectTimeout=2`**: `BatchMode` makes SSH fail instead of prompting for a password, which would hang the hotkey forever. `ConnectTimeout=2` caps the wait at 2 seconds if the HP is asleep or off the network.
- **`DBUS_SESSION_BUS_ADDRESS=...`**: an SSH session isn't part of your desktop session. Pointing it at the user's D-Bus socket lets `busctl --user` talk to GNOME.
- **`PowerSaveMode`**: a property of GNOME's display server (Mutter). `0` = display on, `3` = off. The script reads the current value first, so it knows whether the screen was blank, then sets it to `0` to wake the screen. This works on Wayland, where older tricks like `xset dpms force on` don't.
- **`sleep 2`**: only when the screen was actually off. It gives the HP time to start sending a signal over HDMI before the monitor looks for one. If the screen was already on, the script skips the wait, so the shortcut stays fast.
- **`$M1DDC ... set input "$HP_INPUT"`**: the actual DDC command. The screen goes to the HP and the KVM follows. If the HP was locked, you land on its lock screen and type your password with the shared keyboard.

Make it executable and test it from the terminal:

```bash
chmod +x ~/benq-kvm/switch-to-hp.sh
~/benq-kvm/switch-to-hp.sh
# HP display was off - woke it, waiting for HDMI signal
# Writing 17     <- the monitor should now show the HP
```

To check the blank-screen fix specifically, turn the HP's display off from the Mac, then switch:

```bash
ssh hp-laptop 'export DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus;
  busctl --user set-property org.gnome.Mutter.DisplayConfig /org/gnome/Mutter/DisplayConfig \
  org.gnome.Mutter.DisplayConfig PowerSaveMode i 3'
sleep 4 && ~/benq-kvm/switch-to-hp.sh
for i in 1 2 3 4 5 6; do sleep 1.5; m1ddc display 1 get input; done   # should stay 17
```

> **Suspend is a different case.** A suspended laptop can't answer SSH, so the Mac has no way to wake it. The script still tries to switch, but the monitor falls back to the Mac. The simple fix is to **keep the HP plugged in** and make sure Ubuntu doesn't suspend on idle while it's plugged in (*Settings → Power → Automatic Suspend → When Plugged In: off*). Ubuntu also doesn't suspend on lid close while an external monitor is connected.

### 1.4 Bind `Ctrl + Esc` with Hammerspoon

macOS has no built-in way to bind a global hotkey to a shell script from the command line. The Shortcuts app works, but you have to click through the GUI, and it pushes you toward three- and four-key combos. I used [Hammerspoon](https://www.hammerspoon.org/), a free Lua-scriptable automation app:

```bash
brew install --cask hammerspoon
```

> I tried `skhd` first, but Homebrew builds it from source and the build failed because it wanted a newer Xcode. Hammerspoon installs as a prebuilt app, so it avoids that.

Create `~/.hammerspoon/init.lua`:

```lua
require("hs.ipc")      -- enables the `hs` CLI, useful for testing from a terminal
hs.autoLaunch(true)    -- start Hammerspoon at login

local LOG = os.getenv("HOME") .. "/benq-kvm/hotkey.log"
local function log(msg)
  local f = io.open(LOG, "a"); f:write(os.date("%H:%M:%S ") .. msg .. "\n"); f:close()
end

-- Ctrl+Esc: switch BenQ RD280U (monitor + KVM) to the HP laptop
benqHotkey = hs.hotkey.bind({"ctrl"}, "escape", function()
  log("hotkey pressed")
  hs.alert.show("Switching to HP…")
  hs.task.new("/bin/bash", function(code, out, err)
    log("exit=" .. code .. " out=" .. (out or "") .. " err=" .. (err or ""))
  end, {os.getenv("HOME") .. "/benq-kvm/switch-to-hp.sh"}):start()
end)
log("config loaded, hotkey=" .. tostring(benqHotkey))
hs.alert.show("BenQ switch: Ctrl+Esc ready")
```

What matters here:

- **`benqHotkey = hs.hotkey.bind(...)`**: assign the hotkey to a **global** variable. **This is the gotcha that cost me time.** My first version called `hs.hotkey.bind(...)` without storing the result. It loaded fine, but pressing the keys did nothing, because nothing referenced the hotkey object and Lua's garbage collector could remove it. Keep a reference.
- **`hs.task.new(...)`**: runs the script asynchronously, so Hammerspoon never freezes waiting on DDC. The callback logs the exit code and output.
- **`hotkey.log`**: each press adds a line, so you can tell whether the hotkey fired or the script failed:

  ```
  11:24:09 config loaded, hotkey=table: 0x7aba7ce080
  11:24:20 hotkey pressed
  11:24:20 exit=0 out=Writing 17
  ```
- **`hs.autoLaunch(true)`**: Hammerspoon starts at login, so the shortcut survives reboots.

Launch it (`open -a Hammerspoon`) and grant any permission it asks for. You should see the "Ctrl+Esc ready" alert and a 🔨 icon in the menu bar. After editing the config, choose **🔨 → Reload Config**.

You can test the hotkey from a terminal without touching the keyboard:

```bash
hs -c 'hs.eventtap.keyStroke({"ctrl"}, "escape")'
```

---

## Part 2: Ubuntu (HP laptop)

### 2.1 Install `ddcutil` and allow non-root access

```bash
sudo apt install -y ddcutil
sudo usermod -aG i2c $USER
```

`ddcutil` talks to the monitor through `/dev/i2c-*` devices, which belong to the `i2c` group. Adding yourself to that group lets the script run **without `sudo`**, which matters because a keyboard shortcut can't type a password. **Log out and back in** for the group change to take effect.

Check:

```bash
id -nG             # should include i2c
ddcutil detect     # should list the BenQ RD280U
ddcutil getvcp 60  # current input source
```

### 2.2 The Ubuntu script: `switch-to-mac.sh`

```bash
#!/bin/bash
# Ubuntu: switch the BenQ RD280U to the MacBook's input (19 = 0x13).
# One-time setup on the HP:
#   sudo apt install ddcutil
#   sudo usermod -aG i2c $USER   # then log out/in
MAC_INPUT="${MAC_INPUT:-0x13}"
ddcutil --model "RD280U" setvcp 60 "$MAC_INPUT" --noverify 2>/dev/null \
  || ddcutil setvcp 60 "$MAC_INPUT" --noverify
```

Line by line:

- **`MAC_INPUT="${MAC_INPUT:-0x13}"`**: the Mac's input (USB-C = `0x13` = 19). You can override it the same way as on the Mac.
- **`--model "RD280U"`**: targets the BenQ by model name. This matters if the laptop also has another external screen.
- **`setvcp 60 ...`**: sets VCP feature `0x60` (input source).
- **`--noverify`**: don't read the value back afterwards. Once the input switches, the HP no longer has the monitor, so a read-back would fail and slow the command down.
- **`|| ddcutil setvcp ...`**: if model matching fails (some ddcutil versions or EDIDs report the name differently), retry on the default display.

```bash
chmod +x ~/benq-kvm/switch-to-mac.sh
~/benq-kvm/switch-to-mac.sh    # the monitor should switch to the Mac
```

> Some `ddcutil` builds print trace lines like `(ddc_write_only_with_retry) Starting`. They don't affect the switch. Add `> /dev/null` to the commands if they bother you.

### 2.3 Bind `Ctrl + Esc` in GNOME

The GUI route: **Settings → Keyboard → View and Customize Shortcuts → Custom Shortcuts → +**

- **Name:** Switch BenQ to Mac
- **Command:** `/home/<your-user>/benq-kvm/switch-to-mac.sh`
- **Shortcut:** `Ctrl + Esc`

Or do it in one go from a terminal, for example over SSH from the Mac. This version **appends** to your existing custom shortcuts instead of replacing them:

```bash
# Needed when running over SSH so gsettings reaches your desktop session
export DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus

KEY=org.gnome.settings-daemon.plugins.media-keys
P=/org/gnome/settings-daemon/plugins/media-keys/custom-keybindings/benq-switch/

cur=$(gsettings get $KEY custom-keybindings)
case "$cur" in
  *benq-switch*)   new="$cur" ;;                       # already registered
  "@as []"|"[]")   new="['$P']" ;;                     # first custom shortcut
  *)               new="${cur%]}, '$P']" ;;            # append to existing list
esac
gsettings set $KEY custom-keybindings "$new"

S=$KEY.custom-keybinding:$P
gsettings set $S name    "Switch BenQ to Mac"
gsettings set $S command "$HOME/benq-kvm/switch-to-mac.sh"
gsettings set $S binding "<Control>Escape"
```

Before you pick a combo, check that nothing else uses it:

```bash
gsettings list-recursively | grep -i "<Control>Escape"
```

---

## Part 3: Bonus: remote desktop from the Mac to the HP (at home or away)

The shortcut covers the times I'm at the desk. When I'm not, on the sofa or away from home, I still need the Ubuntu machine. Ubuntu already includes an RDP server (GNOME Remote Desktop), and Microsoft's free **Windows App** on the Mac connects to it. Add **Tailscale**, and the same connection works from anywhere without opening a single port on the router.

```
 MacBook (Windows App)  ── RDP over Tailscale (WireGuard) ──▶  HP Ubuntu (GNOME Remote Desktop)
                            direct on home Wi-Fi, encrypted       port 3389, shares your live session
                            peer-to-peer when away
```

### 3.1 Turn on GNOME Remote Desktop (Ubuntu)

GNOME has three remote desktop modes. I use **desktop sharing**: you connect to the session that's already running on the HP, with the same apps and windows you left open. On recent Ubuntu, `gnome-remote-desktop` is installed already; it's just turned off.

The GUI route: **Settings → System → Remote Desktop → Desktop Sharing**. Turn on *Desktop Sharing* and *Remote Control*, then set a username and password.

Or do it from a terminal, which also works over SSH:

```bash
# Needed when running over SSH so the commands reach your desktop session
export DBUS_SESSION_BUS_ADDRESS=unix:path=/run/user/$(id -u)/bus

# 1. A self-signed TLS certificate (RDP connections are encrypted)
D=~/.local/share/gnome-remote-desktop; mkdir -p $D
openssl req -new -newkey rsa:2048 -days 3650 -nodes -x509 \
  -subj "/CN=$(hostname)" -out $D/rdp-tls.crt -keyout $D/rdp-tls.key
chmod 600 $D/rdp-tls.key
grdctl rdp set-tls-cert $D/rdp-tls.crt
grdctl rdp set-tls-key  $D/rdp-tls.key

# 2. RDP login: a separate password from your Ubuntu login, so pick a strong one
grdctl rdp set-credentials your-rdp-user 'a-long-random-password'

# 3. Allow keyboard/mouse control (the default is view-only), then enable
grdctl rdp disable-view-only
grdctl rdp enable
systemctl --user enable --now gnome-remote-desktop

# 4. Check
grdctl status          # RDP: Status: enabled, View-only: no
ss -ltn | grep 3389    # the server is listening
```

What each step does:

- **TLS certificate:** RDP refuses to start without one. A self-signed certificate is fine for your own machines. Windows App shows a "certificate not verified" warning the first time; accept it once.
- **`set-credentials`:** the username and password the Mac sends. They're stored in the GNOME keyring, not in your Ubuntu account.
- **`disable-view-only`:** without this you can watch the HP's screen but not type or click.
- **`systemctl --user enable --now`:** a **user** service, so it starts each time you log in on the HP.

> **The HP must be logged in.** Desktop sharing attaches to a running session, so if the HP has rebooted and is at the login screen, there's nothing to connect to. A locked screen is fine: you see the lock screen remotely and unlock it there. Keeping the HP plugged in, which you already do for the monitor switching, means it never suspends.

### 3.2 Reach it from anywhere with Tailscale

[Tailscale](https://tailscale.com/) builds a private WireGuard network between your devices. Install it on both machines, sign in with the same account, and each device gets a stable `100.x.y.z` address.

```bash
# Ubuntu
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
tailscale ip -4                     # e.g. 100.64.10.20, the address the Mac will use

# Is it installed and running?
tailscale version
systemctl is-active tailscaled      # active
systemctl is-enabled tailscaled     # enabled = starts on boot
```

On the Mac, install the Tailscale app and sign in. Then check the path between the two:

```bash
tailscale ping hp-ubuntu
# pong from hp-ubuntu (100.64.10.20) via 192.168.1.50:41641 in 4ms   <- "via <LAN IP>" = direct
tailscale status | grep hp-ubuntu
# ... active; direct 192.168.1.50:41641                                <- not "relay"
```

Why I use the Tailscale address even at home:

- **One address everywhere.** On the same Wi-Fi, Tailscale connects directly over the LAN (4 ms in my case). Away from home, it connects peer-to-peer through NAT. You never switch between two saved connections.
- **Nothing exposed.** Port 3389 is never forwarded on the router. Only your own Tailscale devices can reach it. **Never put RDP directly on the internet**; bots scan for it all day.

### 3.3 The Mac client: Windows App

```bash
brew install --cask windows-app     # Microsoft's RDP client (formerly "Microsoft Remote Desktop")
```

Add the HP as a **saved PC**, not as a double-clicked `.rdp` file. Windows App can't store a password for `.rdp` files, so with a file it asks for the password on every connection:

1. **+ → Add PC**
2. **PC name:** the HP's Tailscale IP (`100.64.10.20`)
3. **Credentials → Add credentials:** the RDP username and password from step 3.1. They're saved in the macOS Keychain, so no more prompts.
4. **Friendly name:** `HP Ubuntu`
5. **Display:** see the next section. These settings make the biggest difference to quality.

### 3.4 Making it sharp and fast

My first connection worked but looked bad: black bars, huge blurry icons, and noticeable lag. Three separate fixes, in the order I found them:

**1. Black bars and stretched picture → use extend mode**

By default GNOME **mirrors** the HP's own laptop screen. Mine is 1920×1080 at 125% scaling, so the Mac received a small 16:9 picture and stretched it to fill a 3:2 monitor. In **extend** mode, GNOME instead creates a **virtual monitor sized to the Windows App window**:

```bash
gsettings set org.gnome.desktop.remote-desktop.rdp screen-share-mode extend
# back to mirroring: ... screen-share-mode mirror-primary
```

Reconnect for it to take effect. One catch: the virtual screen sits **beside** the laptop's own screen. Windows already open there stay there, so press `Super` for the overview and drag one across if you need it. New windows open on the remote screen.

**2. Lag → let the GPU encode the video**

RDP sends your screen as an H.264 video stream. GNOME can encode it on the GPU through VA-API, but the logs showed it had fallen back to the CPU:

```bash
journalctl --user -u gnome-remote-desktop --since "-30min" | grep -i vaapi
# [RDP] Did not initialize VAAPI: Failed to initialize VA display: unknown libva error
```

The HP has Intel UHD 620 graphics, and Ubuntu didn't include the Intel VA-API driver (`iHD`). Install it and reconnect:

```bash
sudo apt install -y intel-media-va-driver-non-free vainfo
vainfo | grep -i driver        # Intel iHD driver ...
journalctl --user -u gnome-remote-desktop --since "-5min" | grep -i vaapi
# [HWAccel.VAAPI] Successfully initialized VAAPI 1.23 with vendor: Intel iHD driver ...
```

> Older Intel GPUs (before Broadwell) use `i965-va-driver` instead. AMD GPUs use `mesa-va-drivers`.

**3. Soft, blurry text → turn on "Optimize for Retina displays"**

With Retina optimization **off**, Windows App asks for a screen at the Mac's *point* size (1920×1280), and macOS then doubles every pixel to fill the 3840×2560 panel. That's where the blur comes from. Turn it **on**:

**Windows App → (tile) ⋯ → Configure… → Display**
- **Resolution:** Default for this display
- **Optimize for Retina displays:** **on**
- **Update the session resolution on resize:** on

You can check the result on the HP:

```bash
gdbus call --session --dest org.gnome.Mutter.DisplayConfig \
  --object-path /org/gnome/Mutter/DisplayConfig \
  --method org.gnome.Mutter.DisplayConfig.GetCurrentState | grep -o "Meta-0.\{0,60\}"
# The virtual monitor (Meta-0) should now be 3840x2560 at scale 2.0
```

3840×2560 at 200% scaling matches the BenQ pixel for pixel: the same size as on the Mac, at full sharpness. This only works smoothly because the GPU is now doing the encoding. Without fix 2, this many pixels would bury the CPU.

If it ever feels heavy, especially on a weak connection away from home, use a **window instead of full screen**. Fewer pixels to encode, and text stays sharp.

### Remote desktop troubleshooting

| Symptom | Fix |
|---|---|
| Can't connect at all | Is the HP logged in? Run `grdctl status`; you want *Unit status: active*. Run `ss -ltn \| grep 3389`. From the Mac, `nc -z <tailscale-ip> 3389`. |
| Password prompt every time | You opened an `.rdp` file. Add a saved PC with credentials instead (3.3). |
| Black bars, big blurry UI | `screen-share-mode extend` (3.4, fix 1) |
| Laggy, HP fan spinning | GPU encoding is off. Install the VA-API driver (3.4, fix 2). |
| Soft text | Turn on *Optimize for Retina displays* (3.4, fix 3) |
| Slow only when away from home | `tailscale status` shows `relay` instead of `direct`, or your home upload is the limit. Use a smaller window. |

---

## Find your own input codes

Input values differ between monitor models and sometimes between firmware versions. Don't guess; ask the monitor:

**Ubuntu**, the most reliable, because it lists every input the monitor supports:

```bash
ddcutil capabilities | grep -A6 "Feature: 60"
#   Feature: 60 (Input Source)
#      Values:
#         0f: DisplayPort-1
#         11: HDMI-1
#         13: ...
ddcutil getvcp 60      # which one is active right now
```

**macOS**:

```bash
m1ddc display 1 get input   # value of the input the Mac is on
```

The simplest approach: on each laptop, read `getvcp 60` / `get input` while that laptop is on screen. Each laptop then knows its own code, and you put the **other** laptop's code into its script.

---

## Troubleshooting

| Symptom | Likely cause and fix |
|---|---|
| `m1ddc get luminance` returns nothing | DDC/CI is disabled in the monitor's on-screen menu. Turn it on. |
| Mac hotkey does nothing, but the script works in a terminal | Hotkey object was garbage-collected: assign it to a global (`benqHotkey = ...`). Check `~/benq-kvm/hotkey.log`. |
| Script works in a terminal, fails from the hotkey | `PATH` isn't loaded. Use absolute paths (`/opt/homebrew/bin/m1ddc`). |
| `ddcutil: Permission denied` / `No /dev/i2c devices` | User isn't in the `i2c` group, or you haven't logged out and in since adding it. |
| Screen switches but the keyboard and mouse stay behind | In the monitor's on-screen menu, set which input the USB-C upstream is paired with and which input the USB-B upstream is paired with. |
| Monitor switches to the HP, then jumps back to the Mac after ~5 s | The HP's screen was blank, so HDMI had no signal and the monitor's auto input moved on. The SSH wake step in `switch-to-hp.sh` fixes this. Check `ssh -o BatchMode=yes hp-laptop true` works without a password. |
| Still jumps back, and the script prints "HP not reachable over SSH" | The HP is suspended, so it can't be woken remotely. Keep it plugged in and turn off *Automatic Suspend → When Plugged In*. |
| Wrong input selected | Your input codes differ. See [Find your own input codes](#find-your-own-input-codes). |
| `brew install skhd` fails asking for Xcode | Use Hammerspoon (prebuilt) instead, as in this post. |

---

## Wrap-up

Two small scripts, one hotkey per machine, and the BenQ RD280U's KVM does the rest:

- **macOS:** `m1ddc` + Hammerspoon → `Ctrl + Esc` wakes the HP's screen over SSH, then hands the monitor to it
- **Ubuntu:** `ddcutil` + a GNOME custom shortcut → `Ctrl + Esc` hands it back to the Mac
- **Away from the desk:** GNOME Remote Desktop + Tailscale + Windows App → the full Ubuntu desktop on the Mac, sharp and smooth, from anywhere

The same approach works for almost any DDC/CI-capable monitor with a KVM (Dell, LG, and others). Only the input codes change. You can extend the scripts too: a third laptop, a brightness hotkey (`m1ddc set luminance 60`, `ddcutil setvcp 10 60`), or a "focus mode" that dims the screen. The monitor menu never has to come out again.
