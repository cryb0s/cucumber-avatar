# Cucumber Avatar

A 3D cucumber streaming avatar that follows your head, with **your real eyes and mouth** cut out of your webcam and placed on its face. Made for OBS.

- Your head turn, nod and tilt move the cucumber. The top half follows instantly and the bottom half lags behind and springs after it.
- Your eyes and mouth are cropped live from the webcam using the face outline, so blinks, mouth shapes and expressions come through without any rigging.
- It falls asleep (closed eyes, breathing, floating Zzz) when it can't see your face, and wakes up with a hop.
- Optional voice reaction: the cucumber squashes and stretches when you talk.
- A **pickle variant**: olive, lumpy and wet, and it drips vinegar when it moves. Press **P** to switch between cucumber and pickle.
- **Bites from Twitch chat**: with [Streamer.bot](https://streamer.bot/), a viewer redeeming a channel point reward takes a bite out of the avatar at a random spot. Crumbs fly, it flinches, and a bitten pickle leaks juice. Bites grow back.
- **Pickle Mode from Twitch chat**: another reward turns the avatar into the pickle for 2 minutes, then it turns back.
- The pickle makes wet slap sounds when its bottom half swings.
- A **birthday hat** you can switch on and off, for the cucumber and the pickle. Press **T**.
- A **cartoon face** as an alternative to your real eyes and mouth: drawn eyes, eyebrows and mouth that copy your blinks, brows, gaze and mouth shape. Press **F** to switch.
- **Slices from Twitch chat**: a third reward flashes a blade across the avatar and leaves a shallow cut. One slice in ten is **CRITICAL!** and cuts an end clean off, and one in twenty is a **Dimension Slash**: a flurry of cuts that ends with both ends cut off. Everything grows back.
- **Throw object from Twitch chat**: one reward throws a random object at the avatar. Tomatoes, peaches, plums and water balloons splat and leave a stain that runs down the skin. A rubber duck, a tennis ball and a frying pan bonk it, bounce off, and leave it seeing stars.
- **Power-up**: now and then the avatar powers up, with spiky golden hair and a blazing aura. While it lasts it dodges every bite, slice and throw, until chat has drained its energy bar. Then it is worn out for a minute.
- Everything runs locally in your browser. Your webcam video and microphone are never uploaded anywhere.

> **Status:** early prototype, built and tweaked by hand. Expect rough edges.

## Quick start (Windows + Chrome)

1. Download or clone this folder somewhere permanent, for example `C:\Cucumber\cucumber-avatar\`.
2. Open `index.html` in Chrome. Allow the camera when asked. An internet connection is needed the first time to load the 3D library and the face tracker.
3. Look straight at the camera and click **Recenter** in the settings panel.
4. Press **H** to show or hide the settings panel.
5. Press **P** to switch between the cucumber and the pickle. The choice is remembered. Like **H**, the key only works while the cucumber window is the active window.
6. Press **T** to put the birthday hat on or take it off. This is remembered too.
7. Press **F** to switch between your real eyes and mouth and the cartoon face. This is remembered too.

### Launch it as a bare window (recommended for OBS)

Windows limits a shortcut's Target box to 260 characters, which is too short for all the flags, so use the included **`launch-cucumber.bat`** instead. Double-click it to start the cucumber. To get a desktop icon, right-click it and choose **Send to > Desktop (create shortcut)**.

It finds Chrome in the usual install locations (if yours is somewhere else, open the file in Notepad and set the `CHROME` path at the top). Inside, it runs Chrome with these flags:

```
--app=<path to index.html>
--user-data-dir=%LOCALAPPDATA%\CucumberAvatar
--disable-features=CalculateNativeWinOcclusion
--disable-backgrounding-occluded-windows
--disable-renderer-backgrounding
--autoplay-policy=no-user-gesture-required
```

- `--app=` opens the page in a window with no tabs or address bar.
- `--user-data-dir` starts a separate Chrome profile so the other flags actually apply, even if Chrome is already open. It also keeps this window's camera permission and slider settings separate.
- `--autoplay-policy=no-user-gesture-required` lets the page play the bite sound without you having to click inside the window first.
- The other flags stop Chrome from pausing the window when other windows cover it, which would freeze the capture in OBS.

## Using it in OBS

OBS's built-in Browser Source does **not** reliably allow camera access, so capture the Chrome window instead:

1. In the settings panel, set **Background** to **Magenta screen**. (Green would cut into the cucumber.)
2. In OBS, add a **Window Capture** source and pick the cucumber window.
3. Set **Capture Method** to *Windows 10 (1903 and up)* and turn off **Capture Cursor**.
4. Add a **Chroma Key** filter to the source, set **Key Color Type** to *Magenta*, and raise *Similarity* and *Smoothness* until the edges are clean.
5. Press **H** to hide the settings panel, and don't minimize the window (OBS can't capture a minimized window).

## Preview mode (no camera)

Open `index.html?preview` to see the cucumber on its own, gently swaying, with no camera, microphone or face tracker. It is useful for working on the look, or on a machine without a webcam. Press **H** for the settings panel.

Add `variant=pickle` or `variant=cucumber` to the address to start as that variant, for example `index.html?preview&variant=pickle`. Add `face=cartoon` or `face=real` to pick the face the same way. With no camera, the cartoon face idles: it blinks and glances around.

## Bites from Twitch chat (Streamer.bot)

A viewer redeems a channel point reward, and a bite is taken out of the avatar at a random spot that is clear of the eyes and mouth. The viewer's name floats up from the bite. A bitten pickle squirts juice and keeps dribbling from the bite until it grows back.

The avatar listens to Streamer.bot's WebSocket Server on the same computer. It takes a bite when **an action named `Crybos bite` runs**, or when **a channel point reward titled `Crybos bite` is redeemed**. Either one is enough, and if both happen for the same redemption it still counts as one bite.

Set it up once in Streamer.bot:

1. **Turn on the WebSocket Server.** Go to **Servers/Clients > WebSocket Server**. Keep the defaults (address `127.0.0.1`, port `8080`, endpoint `/`) and make sure **Auto Start** is on and the server is running.
2. **Create the reward.** Go to **Platforms > Twitch > Channel Point Rewards**, right-click in the list and choose **Add**. Set the **Title** to `Crybos bite` and pick a cost. Your broadcaster account must be connected in Streamer.bot, and Twitch only offers channel points to Affiliates and Partners.
3. **Create the action.** Go to **Actions & Queues > Actions**, right-click in the list and choose **Add**. Set the **Name** to `Crybos bite`.
4. **Connect them.** Select the action, right-click in the **Triggers** pane, and add the Twitch channel reward trigger (**Reward Redemption**). Choose the `Crybos bite` reward in it.
5. **Try it.** Right-click the trigger and choose **Test Trigger**. The avatar should lose a chunk.

In the avatar's settings panel (press **H**), the **Chat redeems** section shows whether it is connected to Streamer.bot (the connection details are under its **Connection** heading, and a dot beside the section name shows the state even while it is closed). It keeps trying every few seconds, so the order you start things in does not matter.

- You can add other triggers to the same action, such as a chat command, and add your own sub-actions to it, such as a sound or a chat message.
- To use a different name, change **Action or reward name** in the panel to match.
- If you turned on a password in Streamer.bot's WebSocket Server settings, type it into **Password**. It is stored in this browser profile's local storage, unencrypted.
- To test without Streamer.bot, press **B** or click **Take a bite**.
- Each bite plays a chomp sound (`sounds/chomp.mp3`). Set **Bite sound volume** to zero to turn it off, or replace the file to use your own sound. The sound comes out of your computer's speakers like any other app, so OBS picks it up through **Desktop Audio**, not through the Window Capture source.

## Pickle Mode from Twitch chat (Streamer.bot)

A viewer redeems a second reward, and the avatar becomes the pickle for 2 minutes, then goes back to the cucumber. If someone redeems it again while it is running, another 2 minutes are added.

It works the same way as bites. The avatar starts Pickle Mode when **an action named `Pickle Mode` runs**, or when **a channel point reward titled `Pickle Mode` is redeemed**. In Streamer.bot, repeat steps 2 to 5 of the bites setup above with the name `Pickle Mode`: create the reward, create the action, add the Reward Redemption trigger, and test it.

- **Pickle Mode** in the settings panel shows the time left, and has **Start** and **Stop** buttons for testing.
- **Lasts (sec)** changes the 2 minutes.
- Pressing **P** while Pickle Mode is running ends it straight away.
- If the avatar is already the pickle because you chose it, Pickle Mode changes nothing you can see.

### Pickle swing sounds

Whenever the pickle is showing, its springy bottom half makes a wet slap each time it swings out and turns back. One of the sounds in `sounds/plaps/` is picked at random, and bigger swings are louder. Small wobbles stay quiet. **Pickle swing sound volume** in the panel sets the level, and zero turns it off. Like the bite sound, it needs the launcher (or one click inside the window) before Chrome lets it play, and OBS hears it through **Desktop Audio**.

## Cucumber Slice from Twitch chat (Streamer.bot)

A viewer redeems a third reward, and a steel blade flashes across the avatar and leaves a shallow, slanted cut at a random spot that is clear of the eyes and mouth. The viewer's name floats up from it. A cut pickle sprays juice the way the blade went and keeps weeping from the cut.

Each slice has a 10% chance to be **critical**. "CRITICAL!" flashes on screen, a heavier sound plays, and the blade goes straight through: the end above the eyes or below the mouth is cut off, tumbles away and falls out of the picture, leaving the cut face showing. A critical slice through the pickle lets out a lot of juice at once, the stump keeps pouring, and the falling piece trails drops.

Each slice also has a 5% chance to be a **Dimension Slash**. "DIMENSION SLASH!" flashes on screen and one long sound plays (`sounds/dimension-slash.mp3`), with the cuts timed to it: three big opening slashes, a flurry of seventeen quick cuts, and then the top end and the bottom end are both cut off on the last two blows. On the pickle that means juice everywhere. Only one runs at a time; if another comes up while it is running, it becomes a critical slice instead.

Cuts close and cut-off ends grow back after the same time as bites (**Bites and cuts grow back after**).

It works the same way as bites. The avatar takes a slice when **an action named `Cucumber Slice` runs**, or when **a channel point reward titled `Cucumber Slice` is redeemed**. In Streamer.bot, repeat steps 2 to 5 of the bites setup above with the name `Cucumber Slice`.

- **Critical chance (%)** and **Dimension Slash chance (%)** in the settings panel change the 10% and the 5%. Set one to 0 to turn it off. The rest of the slices are ordinary ones.
- To test without Streamer.bot, press **S** or click **Slice**. **Critical** forces a critical slice, and **Dimension** (or the **D** key) forces a Dimension Slash.
- The sounds are `sounds/slice1.mp3` and `sounds/slice2.mp3` (one is picked at random) and `sounds/slice-critical.mp3`. **Slice sound volume** sets the level, and zero turns them off.
- Both ends can be off at the same time. A critical slice on an end that is already off puts it back and cuts it again.
- While the birthday hat is on, a critical slice only cuts the bottom end off, and putting the hat on makes a missing top end grow back straight away. A Dimension Slash is the exception: it takes the top end anyway, and the hat comes off until that end has grown back.
- The Dimension Slash timings are the `DIM_CUTS` and `DIM_OFF` lists in `js/slices.js`, in seconds from the start of the sound. Change them there if you replace the sound.

## Throw object from Twitch chat (Streamer.bot)

A viewer redeems a fourth reward, and something is thrown at the avatar from off screen. Each redeem picks one object at random from the pool, never the same one twice in a row. The viewer's name floats up from the spot it hit.

- **Soft objects** (tomato, peach, plum, water balloon) squash against the skin and burst. A stain is painted onto the skin, bits and juice fly, and drops run down from the stain. The water balloon pops and leaves a faint wet patch that dries quickly. Stains stay clear of the eyes and mouth.
- **Solid objects** (rubber duck, tennis ball, frying pan) bonk the avatar, which gets shoved and sees stars, and then bounce off and fall away. They can land anywhere, including the face. The frying pan hits hardest.
- Several redeems at once go out one after another, a fraction of a second apart.

It works the same way as bites. The avatar throws something when **an action named `Throw object` runs**, or when **a channel point reward titled `Throw object` is redeemed**. In Streamer.bot, repeat steps 2 to 5 of the bites setup with that name.

- **Mess stays for (sec)** in the settings panel is how long stains last before they fade out.
- **Show who threw it** turns the floating name on or off, and **Throw sound volume** sets the level of the squelches and bonks (zero turns them off).
- To test without Streamer.bot, press **X**, or use **Throw** in the panel. The list beside it picks one object instead of a random one.
- Splats use the wet slap sounds in `sounds/plaps/`. The duck, ball and pan sounds are made on the spot, so there are no extra sound files.
- Everything is drawn in code, so there are no new image or model files. To add an object, add a build function and an entry to `TH_TYPES` in `js/throws.js`.

## Power-up

Now and then the avatar powers up. Spiky golden hair shoots out of its head, a flame-like aura burns around it, it hovers a little, and an energy bar appears beside it. The surge also closes every bite and cut and burns off any stains.

**While it is powered up, nothing chat does can touch it.** It sidesteps every attack:

- a **bite** snaps shut on thin air where it was,
- a **slice** flashes through empty space, and the same goes for a critical slice and for every cut of a Dimension Slash,
- a **thrown object** sails past and falls out of the picture.

Chat can still break it. Every dodge drains the energy bar, and the bar shows how far gone it is:

| Energy | Bar | Avatar |
| --- | --- | --- |
| 100% to 75% | pulsing blue, crackling with sparks | full aura, hair fully spiked |
| 75% to 50% | steady green | smaller aura, hair starting to droop |
| 50% to 25% | squirming yellow | faint aura, hair mostly flat |
| 25% to 0% | pulsing red | a wisp of aura, hair just parted in the middle |

At zero the hair falls off, the aura goes out and "POWER DOWN!" flashes. The avatar is then **worn out** for a minute: it slouches, glows faintly red, and every attack lands again. After that it is back to normal.

An ordinary bite, slice or throw counts as one dodge, and by default twenty dodges empty the bar. A critical slice counts as two, and a whole Dimension Slash as about five. To give chat a better shot at that, the Dimension Slash chance is 5 points higher while the avatar is powered up (10% with the default setting), and goes back to normal as soon as the power-up ends.

**When it happens.** Once an hour the avatar rolls the dice, with a 10% chance of powering up. You can also set it off yourself: press **U**, click **Power up** in the panel, or run a Streamer.bot action named `Cucumber Power Up` (handy for a Stream Deck button). Pressing **U** again, or **Stop**, ends it quietly without the worn-out minute.

The **Power-up** section of the settings panel has:

- **Roll for it every (min)** and **Chance on each roll (%)**: how often it rolls and how likely each roll is. Set the chance to 0 to leave it to you alone. The status line at the top of the section counts down to the next roll.
- **Dodges to empty the bar**: how much work chat has to do.
- **Worn out for (sec)**: how long it stays vulnerable afterwards.
- **Power-up sound volume**: the level of `sounds/powerup.mp3`, which plays when it powers up. Zero turns it off.
- **Streamer.bot action name**: the action (or reward) that sets it off. Clear the box to turn that off.

Good to know:

- The birthday hat is blown off for as long as the hair is there, and comes back afterwards.
- The camera zooms out a little while it is powered up, to make room for the hair and the aura.
- The bar sits to the right of the avatar. In a very narrow window the avatar can cover part of it when it dodges that way.
- The hair and aura appear when the sound bursts, 0.4 seconds in. That is `PU_BURST` in `js/powerup.js`, if you replace the sound.

## Settings panel

The panel starts with the status line, **Recenter**, the **Avatar** switch, the **Face** switch and the **Birthday hat** checkbox, which stay visible. Below that are collapsible sections. Click a heading to open it; only one is open at a time, and the one you had open comes back next time. Sections with sliders for the look (Movement, Eyes, Mouth, Face layout) have a **Reset section** button. Click it twice to confirm.

| Section | What it does |
| --- | --- |
| **Movement** | Head strength, smoothing, how bouncy the bottom half is, and cucumber size. |
| **Eyes** | Eye size, how much margin to keep around the eye outline, eye zoom, shifting the crop up or down, and brightness. |
| **Mouth** | Mouth size, how much margin to keep around the lip outline, brightness, and color saturation. |
| **Face layout** | Where the eyes and mouth sit on the cucumber (eye spacing, eye height, mouth height) and how soft the patch edges are. |
| **Cartoon face** | Settings for the cartoon face: blink sensitivity, how much the brows, mouth and eye gaze move, brow height, whether to show teeth and tongue, and a live readout of what the tracker sees. The crop, brightness and outline sliders in **Eyes** and **Mouth** only affect the real face. |
| **Reactions** | How much the pickle drips, voice reaction (with mic level meter, strength and sensitivity), sleep when the face is lost, how long before it falls asleep, and a **Preview sleep** button. |
| **Chat redeems** | **Bites**: action or reward name, how long bites and cuts take to grow back, whether to show who took it, bite sound volume, and a **Take a bite** test button. **Throw object**: action or reward name, how long stains last, whether to show who threw it, throw sound volume, and a **Throw** test button with an object picker. **Pickle Mode**: action or reward name, how long it lasts, **Start** and **Stop** test buttons, and the swing sound volume. **Slices**: action or reward name, critical chance, Dimension Slash chance, slice sound volume, and **Slice**, **Critical** and **Dimension** test buttons. **Connection**: Streamer.bot on/off, address and password. A dot beside the heading shows the connection: green when connected, amber when it is trying, grey when off. |
| **Power-up** | How often it rolls for a power-up and the chance on each roll, how many dodges empty the energy bar, how long it is worn out afterwards, the sound volume, the Streamer.bot action name, and **Power up** and **Stop** buttons. |
| **Setup** | Camera, mirror mode, reverse turn/nod/tilt, and background color. |

Slider values are saved in the browser's local storage for that window or profile.

## Troubleshooting

- **"Permission denied" or no camera.** Allow the camera for the page. Check Windows *Settings > Privacy & security > Camera*. Close any other app or OBS source that is using the webcam.
- **"Tracker failed to load".** The face tracker and 3D library load from the internet. Check your connection.
- **Moves the wrong way.** Use the **Reverse turn / nod / tilt** checkboxes. The **Mirror** checkbox makes it behave like a mirror.
- **OBS capture freezes when the window is covered.** Use the shortcut with the flags above.
- **No bite or slice sound.** Chrome keeps a page silent until you click inside it. Start the avatar with `launch-cucumber.bat`, which lifts that limit, or click once inside the window. Also check **Bite sound volume** in the panel.
- **Voice reaction does nothing.** Click once inside the cucumber window (Chrome can keep audio paused until you interact), or add `--autoplay-policy=no-user-gesture-required` to the shortcut.
- **Glasses frames show in the cutout.** Lower the eye outline margin, raise eye zoom, or use *Shift eye crop up/down*. Lighting from above and to the side also reduces glare.

## Project layout

```
launch-cucumber.bat Windows launcher (bare Chrome window with the right flags)
index.html          Page markup and the settings panel
css/style.css       Styling
js/settings.js      Saved settings, panel toggle, background
js/panel.js         Settings panel: collapsible sections, reset buttons, connection dot
js/cucumber.js      Three.js scene, procedural skin and shape, springy bottom half
js/patches.js       Eye and mouth patches, sleeping face, Zzz
js/cartoonface.js   Cartoon eyes, eyebrows and mouth driven by your expression
js/drips.js         Vinegar drips for the pickle
js/bites.js         Bites: dented skin, painted flesh, crumbs, juice leak
js/slices.js        Slices: blade flash, shallow cuts, critical slices that cut an end off, Dimension Slash
js/throws.js        Thrown objects: the object pool, flight, splat stains, bonks and stars
js/tracking.js      Webcam, MediaPipe face tracking, head pose, patch drawing
js/reactions.js     Microphone voice reaction, sleep preview
js/picklemode.js    Timed Pickle Mode and the pickle's swing sounds
js/hat.js           Birthday hat
js/powerup.js       Power-up: hair, aura, energy bar, dodging, the worn-out state
js/streamerbot.js   Listens to Streamer.bot and triggers bites, Pickle Mode, slices, throws and the power-up
sounds/chomp.mp3    Sound played when a bite is taken
sounds/plaps/       Wet slap sounds for the swinging pickle
sounds/slice*.mp3   Blade sounds for slices and critical slices
sounds/dimension-slash.mp3  Sound the Dimension Slash is timed to
sounds/powerup.mp3  Sound played when the avatar powers up
js/main.js          Render loop and startup
```

The scripts are plain classic scripts that share one global scope, so **the load order in `index.html` matters**. They are not ES modules because modules don't load from `file://`, which is how this is normally run.

## How it works

- **Cucumber.** There is no model file. The body is a lathe (a profile curve spun around an axis) with a slight bend, using a colour map and a faint ridge height map drawn on canvases at load time. The skin is a waxy clearcoat material that reflects a small built-in studio scene. The bottom half is deformed every frame, with the amount of lag depending on each vertex's height.
- **Face tracking.** [MediaPipe Face Landmarker](https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker) gives face landmarks and a head transformation matrix, which drives the cucumber's rotation.
- **Eyes and mouth.** Each frame, the webcam image is cropped around each eye and the mouth, rotated to cancel head tilt, and masked with the outline of the feature (blurred for soft edges). The result is drawn onto small curved planes on the cucumber's surface.

## Ideas for contributors

- Load a hand-made or downloaded `.glb` cucumber model instead of the procedural one. The springy deformation only depends on height, but the eye and mouth placement would need adjusting.
- Add eyebrows to the eye cutouts.
- Cucumber look sliders: length, thickness, colour, shininess, curve.
- Light and tint the face patches to match the cucumber's shading.
- Saved presets.
- Other accessories and reactions.

## Credits

- [three.js](https://threejs.org/) (MIT), loaded from cdnjs.
- [MediaPipe Tasks Vision](https://ai.google.dev/edge/mediapipe) (Apache 2.0) and Google's hosted face landmarker model, loaded from jsDelivr and Google Cloud Storage.
- Slice sounds by floraphonic and DRAGON-STUDIO, from [Pixabay](https://pixabay.com/sound-effects/).

## License

No license has been chosen yet. Until one is added, others can't legally reuse the code. Pick one when you create the repository on GitHub (MIT is a common permissive choice).

## Birthday hat

Tick **Birthday hat** in the panel, or press **T**, to put a party hat on the avatar. It is a striped paper cone with a gold rim and a pom-pom, and it works the same on the cucumber and the pickle. It pops on with a bounce and swings a little behind the head when you move or when a bite makes the avatar flinch.

While the hat is on, the camera zooms out about 10% so the tip stays inside the window. If you have sized your OBS source to the avatar, you may want to adjust it, or raise **Cucumber size** a touch to compensate. The choice is saved, so the hat stays on at the next launch until you switch it off.

## Cartoon face

Set **Face** to **Cartoon** in the panel, or press **F**, to swap your real eyes and mouth for a drawn face that copies your expression. Nothing from your camera video appears on stream in this mode, so glasses glare and dark rooms stop mattering. The face tracker still needs to see you.

It follows:
- **Blinks**, each eye separately, so winks work.
- **Eyebrows**: each one raised or lowered, and whether the inner ends tip up (sad or worried) or down (angry). The eyelids slant to match.
- **Gaze**: the pupils look where you look.
- **Mouth**: open, smile or frown, and small round shapes like "oo". Teeth and a tongue show when the mouth is open, and a big smile squints the eyes a little.

When it can't see your face it idles with an occasional blink and a glance around, and when you step away for long enough it falls asleep as usual.

**Setting it up.** Look at the camera with a relaxed face and click **Recenter**. That sets what "neutral" means for your eyes and brows. Then pull faces and watch the **Cartoon face** section. Its readout shows what the tracker is seeing. If something is too weak or too jumpy, adjust **Blink sensitivity**, **Brow movement**, **Mouth movement** or **Eye look**. Glasses and dim light make blinks and brows less reliable than the mouth, so these sliders matter more for you than for most people.

**How it works.** Blinks, brows and gaze are measured from the face landmarks, against your own neutral face. The mouth uses the expression scores the face tracker can output (jaw open, smile, frown, pucker), and falls back to the landmarks if those are not available. Everything is smoothed and drawn every frame.
