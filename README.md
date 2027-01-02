# Atlas IDE

[Atlas IDE](https://atlas.norynsystem.com/) is a local code editor for macOS, Windows and Linux by [Noryn System Ltd](https://norynsystem.com/about#new-software). [Compare desktop features](https://atlas.norynsystem.com/#desktop-features) or [see Atlas vs VS Code benchmarks](https://atlas.norynsystem.com/#performance) for all three platforms. The visual tour shows the Mac edition.

[**Open Atlas Web**](https://atlas.norynsystem.com/web/) · [**Choose your download**](https://atlas.norynsystem.com/#installation) · [Release files](https://github.com/VarianykDanil/Atlas-Downloads/releases/tag/v2.0.0-rc.36) · [Tour Atlas for Mac](https://atlas.norynsystem.com/#tour) · [Interactive playground](https://atlas.norynsystem.com/#playground)

**Developer preview 2.0 RC 36** · [Extensions](https://atlas.norynsystem.com/#extensions) · [Live Share](https://atlas.norynsystem.com/#live-share) · [Git Desk](https://atlas.norynsystem.com/#git-desk) · Each setup asks before downloading the app. Pick a single installation method for your system. GitHub’s automatic source archives contain this website.

| Desktop | Setup | Other formats | SHA-256 |
|---|---|---|---|
| Apple silicon · macOS 26+ | [Mac Setup](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Setup.dmg) | [Offline launcher](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Launcher.dmg) | [Setup](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Setup.dmg.sha256) · [Offline](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Launcher.dmg.sha256) |
| Windows 10/11 x64 · .NET Framework 4.8+ | [Windows Setup](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Setup.exe) | [Portable ZIP](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Windows-x64.zip) | [Windows](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Windows.sha256) |
| Linux · GTK 3 and Python 3.10+ | [Linux Setup](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Setup-Linux.py) | [Debian / Ubuntu](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Linux.deb) · [Portable](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Linux.tar.gz) | [Linux](https://github.com/VarianykDanil/Atlas-Downloads/releases/download/v2.0.0-rc.36/Atlas-Linux.sha256) |

**Atlas Web** works without an installer or account. Use **Settings → Import** to choose appearance settings from a desktop or web profile. Export saves a web-only settings file. Open a file or folder, use F1 to search commands and review changes before saving. Only appearance, editor settings and explicitly saved search presets persist in the browser. Where direct file access is unavailable, download a copy. Keep the page open until you have saved your work. The browser editor accepts UTF-8 files up to 2 MiB and does not execute project code. [Third-party notices](web/NOTICE.txt).

**Recovery and safe editing** · Recover checkpointed drafts after an interruption. On Mac, first turn on **Pane → Editor Recovery → Protect edits**. On Windows use **F9**. On Linux see **Preferences → Recovery**. Mac and Linux keep local copies as plain text. Windows encrypts drafts for your account. An edit made after the last checkpoint can be lost.

Preview replacements across files, select individual matches and save when ready. Undo selected matches on Mac and Linux or entire eligible tabs on Windows. In Atlas Web, **Review** lets you discard selected changes and undo that discard while the page stays open.

[Recover a Mac session](RecoverSession.png) · [Undo selected matches](UndoSelected.png) · [Review web tabs](ChangeReview.png)

**Portable Workspace** · Open the same project folder on your next computer. On Mac choose **File → Portable Workspace…**. On Windows use **Workspace → Preview workspace or profile…**. On Linux choose **Workspace & Components → Import Profile**. Review the pane layout, shortcuts, appearance and plain snippets before applying. Terminal slots stay idle. Copy the actual project separately.

[Download the Summit example](https://atlas.norynsystem.com/Summit.atlas-profile.json) · [Mac preview](PortableWorkspace.png) · [Linux preview](LinuxProfile.png)

**First filename search on RC 31** · Search while Atlas scans a folder. Save matching options, page through results and pick up renamed files. Windows and Linux project text search prefers your unsaved edits. [Compare all three](benchmarks/README.md#rc-31-first-search).

**Mac recovery** · To return to RC 35 from the exact RC 36 preview, quit Atlas. In the RC 36 offline launcher, choose **Restore RC35…**, select the original Mac ZIP from the [preceding release](https://github.com/VarianykDanil/Atlas-Downloads/releases/tag/v2.0.0-rc.35) and review the separate confirmation. Preserve your project backups. The launcher verifies the archive, keeps RC 36 as a ZIP and swaps the app in place.

**Checkout Replay on Mac** · Open **Runtime Explorer → Replay**. Calculate the total for a £50 Metro basket. Follow the extra £4.95 through a local request, Python and SQLite. **Test fix** replays the bundled checkout with the corrected threshold. [See the comparison](CheckoutReplay.png).

In **Workspace → Remote Projects → This Mac**, set a filter before opening a folder. Choose extensions and one to six parallel readers under **File Types and Readers**. [Compare 30 fresh processes](https://atlas.norynsystem.com/#performance/first-mac) on 20,000 local files.

In **Workspace → Parallel Experiments**, compare your hand-written fix with a local script or on-device proposal. Match time and file limits, review test evidence and choose which edits to import. [See the Relay example](ReviewRules.png).

[Explore six tools](#download-project-tools) with native test reports, project permissions and one-step rollback. Find a branch, verify a commit, push it and review specific lines on GitHub. Type a dot to explore fields and methods. Debug a Python test, inspect variables and rerun after a save. Set up TypeScript, React, Python and Swift with Language Packs. Jump to declarations across a workspace, choose the changes you want and undo a replacement across files. Search large projects with a reusable index and step through large logs a page at a time. Atlas combines a native code editor, terminals, Git, project tasks and a live browser in a customizable workspace. Arrange tools in splits, save your layouts and remap the keyboard shortcuts.

![Atlas Home with a customizable set of developer tools](Home.png)

[Compare desktop capabilities](https://atlas.norynsystem.com/#desktop-features) · All three desktops support task profiles, single-test Python debugging and terminal coverage reports. All three include Git Desk, the in-app Extensions marketplace and Live Share for projects with a shared terminal. Mac adds graphical debugging and dedicated GitHub studios.

## Extensions on macOS, Windows and Linux

Press **Cmd+Shift+X** on Mac or **Ctrl+Shift+X** on Windows and Linux. The marketplace opens in Atlas. Include a copy of your current file or start with an empty draft.

| Desktop | Requirements for Extensions and Live Share |
|---|---|
| Mac | System WKWebView and Python 3.9+ |
| Windows | WebView2 Evergreen Runtime and Python 3.9+ on PATH outside your project |
| Linux | Python 3.10+, WebKitGTK 4.1 and `python3-aiortc` |

- **Atlas** offers seven bundled tools. Try Record Forge to convert a JSON array to JSON Lines. Review the [Record Forge 1.1 update](tools/RecordForge-1.1.0.json) before installing it.
- **Open VSX** searches the online catalog and requests icons for visible results. Choose **Review download** to inspect a package or **VSIX** to import a local file up to 16 MiB. Atlas shows the features it can import. Registry listings can include incompatible extensions.
- **Installed** lets you disable a tool, pin a version or switch to a previous installed version.

In the Studio draft you can use compatible color themes, paired characters, comments and keyboard shortcuts. With a snippet pack, choose **Enable Tab completion**, type a prefix and press **Tab**. Use **Tab** and **Shift+Tab** to move between numbered fields. Press **Escape** to finish.

Try **Prettier** by esbenp on a JavaScript draft. Choose **Format draft** or **Format selection**, review the result and choose **Apply to draft**. Try **Indent Rainbow** to preview highlights. Compatible packages can also offer suggestions, hover help and outlines on demand.

Studio supports part of the VS Code API. Approve each run only if you trust the package with your draft. There is no automatic activation. Extensions that depend on Node.js, native modules, language servers, debug adapters or unsupported APIs cannot run.

Choose **Return to Atlas** and review the proposed edit. Undo is available before saving. If the original has changed, keep a separate copy and merge the changes manually.

[See the Extensions marketplace](Studio79.png)

## Live Share on macOS, Windows and Linux

Press **Cmd+Shift+Y** on Mac or **Ctrl+Shift+Y** on Windows and Linux. The same [desktop requirements](#extensions-on-macos-windows-and-linux) apply.

1. As host, include a single draft or choose a project folder. For a project, save open tabs first and select the files to share. Check every selected file for secrets. Your guest can keep copies. Atlas accepts up to 1,500 eligible saved text files and 16 MiB in total. Hidden files, links, large files and some sensitive files are skipped.
2. Choose **Atlas Tunnel**, **Direct** or **Relay** as described below. Choose **Invite to project** for selected files or **Create invite** for a draft. Send the invite privately. Verify your teammate before choosing **Connect & share**. The guest starts in view mode. Choose **Allow editing** to collaborate.
3. Chat and work side by side. In a project, open files independently. Edits stay in memory until the host chooses **Review changes → Review save** and approves each file. If a file has changed on disk, copy your edits and merge manually. Check for unsaved changes in other tabs first.
4. For a single draft, choose **Review changes → Use shared draft** and then **Return to Atlas**. Save separately in the editor. Copy anything you want to keep before closing Live Share.

**Shared terminal** starts off in a project. Choose **Share terminal** to show commands and output to your teammate. A guest can suggest a command. The host must review and approve every run. Use only trusted commands and projects. Runs use the host’s permissions and can read or change files outside the project. Each starts in the project folder using the saved files on disk, with no interactive input and a 90-second limit. Output can contain secrets.

**Atlas Tunnel** lets your computer host one guest without a separate VPN or a public Atlas server. Keep Atlas open. Give your guest the private five-minute invite. They choose **Join**, paste it and select **Join Atlas Tunnel**. Compare the codes on both screens through a trusted channel. Only choose **Codes match · Connect & share** if they agree.

Both sides approve contacting [PeerJS Cloud](https://peerjs.com/server/getting-started) to exchange connection details. It sees IP addresses and WebRTC session descriptions. Google STUN also sees your IP when enabled. Atlas authenticates both descriptions with a private invite key. Project contents, chat and terminal data travel through an encrypted peer connection. Restrictive networks may require a team TURN relay.

**Direct** works without an Atlas server. Try a local network or shared VPN. For separate networks, turn on **Internet pairing** at both ends before creating codes. This contacts Google STUN to help find a direct route. Codes may reveal IP addresses. The guest chooses **Join**, pastes the invite and sends an answer back. The host pastes the answer. Some networks block direct connections.

**Relay** uses your team’s signaling and TURN server. There is no public Atlas relay. Enter the HTTPS address and your private host access key before inviting a guest. Share only the single-use invite, which expires in five minutes. The guest chooses **Join via relay** and verifies the address. The answer returns automatically. Atlas encrypts the offer and answer. The server can see IP addresses, timing and traffic volume. TURN credentials last one hour. Save your work before reconnecting.

[See a shared project and terminal](LiveShare80.png)

## Git Desk on macOS, Windows and Linux

Open a trusted Git repository at its root and save your tabs. Use **Ctrl+Option+B** on Mac or **Ctrl+Alt+G** on Windows and Linux. Install Git first. Windows needs Git and Python 3.9+ on PATH outside your project.

1. Select a changed file and choose **Review**. Stage or unstage a whole file or a single hunk. Use **Review staged** to inspect the complete set of changes, then choose **Commit**, enter a message and confirm.
2. Use **Branches & worktrees** to create a branch or open another branch in a separate working folder. Your current files stay in place.
3. Select **Push to origin → Compare** to inspect the outgoing commits and destination. After you confirm a push, Atlas checks that the remote branch points to the expected commit.
4. For a GitHub.com origin, sign in with the optional GitHub CLI (`gh`). Choose **Pull requests**, select a file and use **Added lines** to draft a comment locally. Review it before separately confirming a post.
5. Choose **Checks at HEAD** or paste a full commit SHA into **Find revision**. Select a check and choose **Locations**. If it reports a file and line, inspect the source snippet from that exact commit. Fetch the revision first if it is missing locally.

[See the £50 shipping fix in Git Desk on Linux](GitDeskLinux.png)

## Test at Cursor on macOS, Windows and Linux

[Download Checkout](Checkout75.zip) · [Step-by-step guide](https://atlas.norynsystem.com/#test-at-cursor)

Checkout charges £4.95 shipping at the exact £50 free-shipping threshold. Debug just that case and check the fix without running the whole suite.

1. Use Python 3.9+ on Mac and Windows, or Python 3.10+ on Linux. Windows needs Windows 10 version 1809 or later with a real `python.exe` on PATH outside the project. Open the extracted Checkout folder. Review and approve `Checkout.atlas-tasks.json` under [task profiles](https://atlas.norynsystem.com/#task-profiles). The built-in unittest runner uses the profile’s interpreter, working directory and environment. Only launch code you trust.
2. In `test_shipping.py` click the play marker beside line 8. The keyboard shortcut inside a test is **Shift+Command+U** on Mac, **Ctrl+Shift+U** on Windows or **Ctrl+Alt+Shift+U** on Linux.
3. Check that the panel shows `Checkout.test_threshold`. Set the breakpoint to **12** and watch `mode,total,fee`. Choose **Debug Test**, review the launch and inspect the 495-pence fee before the assertion. Enter `c` in the terminal to see the failure and coverage.
4. In `shipping.py` change `pence > 5000` to `pence >= 5000` and save. Select **Rerun Test** under **Run** on Mac, in the Windows task dock or in **Workspace & Components** on Linux. The same case should pass, with line 6 now covered. The regular **Test** action also checks £49.99 and £50.01.

Select a saved UTF-8 Python unittest file up to 2 MiB in the main project. The debugger supports one breakpoint in the selected method and up to 16 watches using names or dotted attributes. Review the output before sharing it. Locals and watch values can contain private data.

## Language Intelligence on three desktops

[Try the Shipping project](Language74.zip) · [Instructions](https://atlas.norynsystem.com/#language-intelligence) · [Imported members](ImportedMembers.png) · [Rename preview](RenamePreview.png) · [Linux editor](LinuxLanguage.png)

Open the extracted folder. Replace `parcel.code` in `demo.tsx` with `parcel.` to see suggestions. Press **Ctrl+Alt+0** (Control+Option+0 on Mac) for automatic completion, list size and optional whitespace formatting on save. With the same modifiers use **7** for completion and local imports, **8** to jump to a definition and **9** to check a file. Save every tab before reviewing a rename. Apply writes directly to disk and clears affected tabs’ undo history.

Use Command Line Tools with Python on Mac, a trusted Python 3.9+ installation on PATH on Windows or Python 3.10+ on Linux. The local engine supports saved UTF-8 Python, JS, JSX, TS, TSX and Swift files up to 1 MiB. It uses basic source analysis. Check edits with your own compiler and tests. Swift module auto-import is unavailable.

### Warm TSX completion

Atlas RC 31 answered sooner in all 180 warm pairs. Both tools returned the four expected labels and insertion edits. Each cell shows median milliseconds over 30 pairs per system and file. Follow the system links for the raw requests.

| System | Atlas | VS Code 1.148.0 | Atlas with 128 extra declarations | VS Code with 128 extra declarations |
| --- | ---: | ---: | ---: | ---: |
| [Mac M3 Pro](benchmarks/rc31-mac-completion.json) | 0.38 | 6.15 | 1.55 | 12.53 |
| [Windows Server 2025 x64](benchmarks/rc31-windows-completion.json) | 0.78 | 15.83 | 1.96 | 21.23 |
| [Ubuntu 24.04 x64](benchmarks/rc31-linux-completion.json) | 1.45 | 42.05 | 2.73 | 38.69 |

We changed the import alias, saved the file and waited 120 ms before asking for members after a dot. We timed the Atlas worker and VS Code completion command, alternating which ran first. We excluded drawing suggestions and one warm-up per file.

**The first request was slower in Atlas on Mac and Windows.** The initial Mac warm-up took 14.49 ms in Atlas and 11.18 ms in VS Code. On Windows it took 3,015.65 ms and 69.01 ms respectively. VS Code had already generated a document outline when the Atlas worker started. [See the warm-ups, p95 and test setup](benchmarks/README.md#rc-31-tsx-completion).

### First filename search

Atlas RC 31 completed the first query sooner than VS Code 1.148.0 in all 90 fresh process pairs. Both tools found all 1,000 paths containing `router` among 20,000 generated files. These are median milliseconds from query to full results with OS caches retained. Process launch and screen rendering were outside the timer.

| System | Atlas | VS Code file API |
| --- | ---: | ---: |
| [Mac M3 Pro](benchmarks/rc31-mac-search.json) | 13.29 | 47.22 |
| [Windows Server 2025 x64](benchmarks/rc31-windows-search.json) | 31.21 | 659.39 |
| [Ubuntu 24.04 x64](benchmarks/rc31-linux-search.json) | 26.93 | 413.79 |

[Compare first-batch and full-result timings](benchmarks/README.md#rc-31-first-search). These figures cover one filename query. Text search has [separate results](https://atlas.norynsystem.com/#performance).

## Run the same project on three desktops

[Download the Summit sample](https://atlas.norynsystem.com/Summit-Tasks.zip), extract it and open the folder containing `main.py`. Install Python 3 on PATH. Windows needs a working `python.exe` and Windows 10 version 1809 or newer for the interactive terminal. Mac and Linux also look for `python3`.

Press **Ctrl+Alt+1** (Control+Option+1 on Mac), import `Summit.atlas-tasks.json` and review the program, working directory, arguments and environment. Accept only projects and commands you trust. Profiles store these settings in plain text. Keep secrets out.

With the same modifiers, press **2** to run, **3** to test both shipping rules and the environment, **4** to step through the program in Python’s debugger, **5** to stop or **6** to restart. Save your edits before starting. Try `next` and `quit` in the debugger. Windows accepts line input. Full-screen terminal applications and graphical debugger features differ by platform. Atlas Web cannot run local programs.

[Mac profile](TaskProfile.png) · [Linux profile](LinuxTasks.png)

## Try it in your browser

Follow the £50 delivery rule across four native Atlas windows in the [animated tour](https://atlas.norynsystem.com/#write). Inspect the [performance dashboard](https://atlas.norynsystem.com/#performance) for medians and 95th percentiles. The [benchmark guide](benchmarks/README.md) covers hardware, different comparison methods and where Atlas takes longer.

Switch between Swift, TypeScript and Python in the [editor snapshots](https://atlas.norynsystem.com/#languages). Select the crystal in the centre of the [Atlas wall](https://atlas.norynsystem.com/#artwork) to replay its animation. Open a surrounding window to browse 40 Mac captures, view the original PNG or try the related interactive demo. See [what stays on your Mac](https://atlas.norynsystem.com/#privacy) when you work offline or connect a service.

The [website](https://atlas.norynsystem.com/) includes a [46-image gallery](https://atlas.norynsystem.com/#showcase) and 65 interactive examples. Start with one of these projects.

- [GitHub Workflow](https://atlas.norynsystem.com/#demo-63) walks you through the Parcels shipping fix, a stale check and a line review without contacting a repository.
- [Test Loop](https://atlas.norynsystem.com/#demo-62) lets you investigate a Saturday bug. Try member suggestions, pause at the weekend rule and verify the fix.
- [Language Packs](https://atlas.norynsystem.com/#demo-61) lets you choose tools, run a sample test and edit a height rule for Summit Park.
- [Project Engine](https://atlas.norynsystem.com/#demo-60) lets you change a map function across files, try nested ignore rules and undo your edits in one step.
- [Editor & Search](https://atlas.norynsystem.com/#demo-59) lets you edit a route across three views, tune search and find a timeout in a sample log.
- [Unified Workbench](https://atlas.norynsystem.com/#demo-58) lets you rearrange two tools, follow a failing test and rehearse recovering an edit in Orbit Checkout.
- [GitHub Release Studio](https://atlas.norynsystem.com/#demo-57) lets you check a sample download, compare versions of Orbit Desktop and rehearse a draft release.
- [GitHub Actions Studio](https://atlas.norynsystem.com/#demo-56) lets you trace the £50 shipping failure in Orbit Checkout, simulate a rerun and compare the fix.
- [Pull Request Studio](https://atlas.norynsystem.com/#demo-55) lets you investigate a failing check in Beacon Maps and rehearse a review.
- [Review Studio](https://atlas.norynsystem.com/#demo-54) lets you check a shipping rule, add a line note and review three files in Harbor Cart.
- [Merge Studio](https://atlas.norynsystem.com/#demo-53) lets you combine changes from two branches of Aurora Mail and preview the result.
- [Git Studio](https://atlas.norynsystem.com/#demo-52) lets you trace a change across a merge in Firefly, compare revisions and stage a single hunk.
- [Universal Debugger](https://atlas.norynsystem.com/#demo-51) lets you step through a simulated C checkout, change breakpoints and test the discount at its exact threshold.
- [Visual App Builder](https://atlas.norynsystem.com/#demo-50) lets you restyle the Orbit habit tracker, inspect code changes and try the controls in Play.
- [Atlas Intelligence 2.0](https://atlas.norynsystem.com/#demo-49) lets you plan a change across two files, review the edits and undo them.
- [Workspace Canvas](https://atlas.norynsystem.com/#demo-48) lets you arrange four panels, zoom into one and fit the whole project back on screen.
- [Fix & Verify](https://atlas.norynsystem.com/#demo-47) lets you fix a weekend opening hours bug, check the new schedule against three tests and undo your edit.
- [Pipeline Studio](https://atlas.norynsystem.com/#demo-46) shows how one failed test can block a build while independent work continues.
- [Atlas Home](https://atlas.norynsystem.com/#demo-45) lets you choose a profile, pin and reorder tools, restore a saved setup and undo a change.
- [Infrastructure Studio](https://atlas.norynsystem.com/#demo-44) lets you scale a simulated Docker service, compare resource limits and roll back a deployment.
- [Multiplayer Workspace](https://atlas.norynsystem.com/#demo-43) lets you approve a simulated guest, change a Swift file while disconnected and reconcile edits on reconnect.
- [Extension Engine 2.0](https://atlas.norynsystem.com/#demo-42) lets you grant Trailhead access to a sample Swift file, tune its diagnostics and simulate a worker restart.
- [Test diagnosis](https://atlas.norynsystem.com/#demo-41) lets you explore a failed weekend test, inspect the source and review a one-line fix. Rerun the simulated tests or undo the patch.
- [Time Travel Debugger](https://atlas.norynsystem.com/#demo-40) lets you step back from a failed checkout and find the missing $12 discount. Compare the snapshots from two simulated Python runs.
- [Runtime Explorer](https://atlas.norynsystem.com/#demo-39) lets you track a parcel through a simulated HTTP request, API handler and SQLite query. Try a delay or a failure and inspect the source.
- [API Studio](https://atlas.norynsystem.com/#demo-38) lets you replay a REST request, a GraphQL query and a text WebSocket exchange with sample data from Harbor. Preview what a teammate would receive.
- [Database Studio Pro](https://atlas.norynsystem.com/#demo-37) lets you change a foreign key action, review the SQL and simulate a migration and rollback.
- [Live UI Inspector](https://atlas.norynsystem.com/#demo-36) lets you pick an element, inspect its dimensions and follow a simulated source map to the matching line.
- [Visual Code Explorer](https://atlas.norynsystem.com/#demo-35) lets you trace calls in Prism and jump to a selected line. Both the graph and the language server results are simulated.
- [Interface 2.0](https://atlas.norynsystem.com/#demo-34) lets you save a split and restore it on a different simulated display.
- [Summit](https://atlas.norynsystem.com/#demo-33) lets you edit seven matches in a Swift file and undo them in one step.
- [Shop](https://atlas.norynsystem.com/#demo-db) lets you trace an order through a SQLite diagram to the customer and product.
- [Tidepool](https://atlas.norynsystem.com/#demo-32) lets you replay a latency spike and inspect a slow request.

These examples run in your tab with sample data. Deployments, pair programming, extensions, test runs, AI suggestions, API requests, terminal commands, agents and remote sessions are simulations. Use Reset to start an example over or the link button to share its starting point.

## Install

Only run software you trust. Compare the file’s SHA-256 with the release checksum before opening it.

### Mac

Open **Atlas-Setup.dmg**, double-click **Atlas Setup**, then choose **Download Atlas**. Choose **Install & Open** to install to `~/Applications/Atlas.app`. For an upgrade, quit Atlas first and choose **Update & Open**. Eject the disk image after opening the app. The offline launcher includes the app. Mac builds are ad hoc signed without Apple notarization and macOS may block them. [Apple’s guidance](https://support.apple.com/en-us/102445).

```text
7e006d302f4eb2858c3d2f910239fb4738f24cd6bedffa8054187501d1103dc8  Atlas-Setup.dmg
```

### Windows

Run **Atlas-Setup.exe** and check the destination. Choose **Download & Install**, then **Open Atlas**. This editor preview is unsigned and Windows may block it. Open a folder with Ctrl+Shift+O, search with Ctrl+P and change font, accent, indentation and wrapping with Ctrl+Comma. For portable use, extract the ZIP and open Atlas.exe.

### Linux

On Ubuntu or Debian open **Atlas-Linux.deb** with the package manager to install dependencies. For per-user setup on a compatible GTK desktop run `/usr/bin/python3 -I -B Atlas-Setup-Linux.py` from the download folder and choose **Download & Install**. This installs under `~/.local/opt/atlas-ide`. To use the portable edition, extract it and run `./Atlas-Linux/atlas-ide`. The launcher and portable edition require Python 3.10+, PyGObject, Cairo, GTK 3, GtkSourceView 4, VTE, WebKitGTK 4.1 and `python3-aiortc`. Use Ctrl+P for Quick Open and change matching in Preferences.

## Remote projects

![Atlas project editor with a Python test report](RemoteProjects.png)

Open a workspace and choose **Workspace → Remote Projects…**. Select a paired SSH host or **This Mac → Dev container** for a running Docker Desktop container. Enter an absolute folder path. The target needs Python 3.9 or later and any tools you use. Try Git status and diff, document symbols from a language server such as pylsp, Python unittest discovery, a single shell command or a Python breakpoint. Only run tools in projects you trust.

You can keep editing the current file while disconnected. Keep the workspace open because drafts stay in memory. Reconnect reads the target again without replaying commands. If the file changed, compare both copies, edit your draft and save the reviewed result. Adjust text size, wrapping, accent, file list, output height and timeout with the sliders button.

[See the cached filter measurement](https://atlas.norynsystem.com/#performance/remote-paths) and [the first listing comparison](benchmarks/README.md#remote-project-files).

## Import from VS Code

![Review settings, snippets and conflicting shortcuts in Atlas](ProfileTransfer.png)

Open a project and choose **File → Import from VS Code…**. Try **Preview example** or select a local profile, workspace, project folder or JSON files. Search the preview for a setting, compare the values and choose the changes to apply. The original files stay untouched.

- Review supported settings, shortcuts, theme colors, snippets, folder pins, tasks and launch profiles. Custom Atlas shortcuts stay protected.
- Check the converted text for multi-field snippets. Atlas selects the first field and inserts later defaults as plain text. A prefix such as `try/except` can become `try_except` after review.
- Tasks and launch profiles each require approval. Importing never runs them or installs extensions.
- Customize the glass, colors, sidebar, density, text size and automatic selection. Reopen the importer to undo the last batch before the next import or quitting. Undo checks for subsequent edits first.

See the [shortcut file benchmark](https://atlas.norynsystem.com/#performance/shortcuts) and [method](benchmarks/README.md#reading-shortcut-files).

## GitHub Workflow

On Mac, choose **Git → GitHub Workflow** (⌃⌥⇧G) from Home or a Git repository root. Use **Try Parcels** in the repository menu for a temporary checkout with its own local bare remote. No GitHub account is needed for this example.

![GitHub Workflow showing the staged shipping fix](GitWorkflow.png)

### Ship the Parcels fix

1. **Commit** shows a staged, one-line change. Free shipping now starts at exactly £50. Read the diff, edit the message, select **Review commit** and confirm. On your own projects use **Stage files** for hunk staging in Git Studio or **Open Source Control** for whole files.
2. **Verify** runs the selected command on saved files in a clean checkout. Run the three Python tests. A passing result belongs to that branch, commit and check configuration for 30 minutes by default. Check results stay in memory. Close the panel or change the command to require a new run.
3. **Push** reads the destination tip when you request a review. Inspect the remote, branch, check and full commit ID. Confirm to publish that exact commit. Parcels pushes into a temporary folder. A successful GitHub push offers a link to prepare a pull request in your browser. Atlas leaves upstream settings and tags alone.
4. **Branches** lets you search with ⌘F, switch to a clean local branch or create one at the current commit. In Parcels, switch back to `main` and verify again to see the original failure. **Worktrees** creates a new branch in a new sibling folder while keeping edits in place. **Fetch** updates one remote-tracking ref without merging or switching.
5. For a real PR, choose **Pull requests → Connect GitHub**. Open **Files** and use the comment button beside a changed or context line. Save a draft, inspect checks and preview the entire review before posting. In **Beacon Maps** all comments stay local.

![An inline draft beside a changed line in Pull Request Studio](InlineReview.png)

### Customize and recover

- Set the opening view, branch prefix, case sensitivity, result limit, sidebar position and width, activity, palette, glass finish, type size, wrapping and density. Remap the launcher in Keyboard Shortcuts.
- Choose Python, Swift, Node or Go in **Verify**, or use an absolute executable with one argument per line and a project-relative folder. Set the timeout and expiry. A zero exit code is only as meaningful as the command you choose. Use a check that actually exercises your project.
- Commit messages and remote branch forms are local to a checkout and branch. Check settings belong to the checkout. These local preferences and real review drafts are plain text. Keep secrets out of them.
- Review plans expire after five minutes and can be consumed only once. Recheck after an external change. If a write cannot be confirmed, inspect the current branch and remote before acknowledging the warning. Atlas never retries the write automatically.
- Use a trusted repository with an existing commit, local branch and configured remote. Operations support conventional ASCII branch names, GitHub.com HTTPS or SSH and absolute local remote paths. HTTPS uses GitHub CLI when installed, otherwise configured Git credentials. Git commands may run hooks, filters and credential helpers. Avoid simultaneous writers. Switching requires clean files and saved tabs. Changed clean tabs reload, clearing their undo history.

### Branch lookup measurements

On an M3 Pro with 20,001 local branches, fresh name lookup and filtering took **33.32 ms** median in Atlas and **495.90 ms** via the VS Code 1.148.0 Git API and an equivalent filter over 30 alternating pairs. Atlas reads names only. VS Code also returns metadata. With an existing index, Atlas took **0.039 ms** median in 30 further trials. All 60 ordered result lists matched. These measurements exclude startup, network and interface rendering. [Raw timing samples](benchmarks/rc19.json).

[Try the browser simulation](https://atlas.norynsystem.com/#demo-63)

## Test Loop and Member Completion

Choose **Develop → Test Loop** (⌃⌥⇧T) in a trusted project. Review the selected test, interpreter, working directory and environment before running. The editor, Test Lab and Fix & Verify share the test profile. Python unittest supports line coverage and debugging with debugpy installed in the selected interpreter. Watch mode can rerun a test after you save.

Choose **Develop → Member Completion** (⌃⌥⇧M) to configure suggestions after a dot, change the delay and result limits, or supply your own member names. Atlas can use nearby declarations and prior uses, built-in API lists for 25 language modes, and results from a connected language server. Choose triggers such as `.`, `?.`, `->` or `::` where supported. Results vary with language and project context.

[Test Loop](TestLoop.png) · [Member Completion](MemberCompletion.png) · [Try Weekend Pass](https://atlas.norynsystem.com/#demo-62)

In the browser simulation, debug Saturday and compare the weekday number with the weekend threshold. Continue, then select `day.isoweekday()` on line 3 and run the checks again. The sample uses in-memory dates and suggestions. It never runs Python or reads your code.

### After-dot completion measurements

Thirty alternating pairs per file measured a request for four TypeScript properties on an M3 Pro Mac. Both paths returned all four expected names and produced the correct edits. Atlas used local lookup. VS Code 1.148.0 used its built-in TypeScript 6.0.3 provider.

| File | Atlas median | VS Code median | Atlas p95 | VS Code p95 |
| --- | ---: | ---: | ---: | ---: |
| Two objects, 177–178 bytes | 0.32 ms | 4.55 ms | 0.63 ms | 8.16 ms |
| Same request after 107 route records, about 8 KiB | 1.69 ms | 5.08 ms | 1.82 ms | 5.64 ms |

The [60 measured pairs](benchmarks/rc18.json) cover warm requests to the first local results. Startup, typing delay, editor rendering, insertion and later server enrichment were outside the timer. Complex types may require a server. These results apply to these two fixtures.

## Language Packs

Choose **Develop → Language Packs** (⌃⌥⇧L). Select **TypeScript / React**, **Python** or **Swift**. Try **New Sample** or open a trusted project. Review the commands before starting a server or running tests. Local tools run with your permissions.

| Pack | Prerequisites for the sample | Test command |
| --- | --- | --- |
| TypeScript / React | Node.js 22.18 or later with native TypeScript support | `node --test` |
| Python | Python 3.10 or later with unittest | `python3 -B -m unittest discover -v` |
| Swift | Swift 6 with Swift Testing in Xcode or the Command Line Tools | `swift test` |

Use **Install Tools** to review and install optional tools in the Atlas support folder for your account. The TypeScript and Python tool installers require Node and npm. The Python installer also uses pip for Ruff. Atlas adapts Swift Testing arguments for Command Line Tools when needed. A sample test requires a manual run. Check your project’s own dependencies and scripts before starting.

- **Toolchain** lets you select the runtime, language server and formatter. Use absolute paths for custom executables.
- **Editor** controls hints, imports, diagnostics and delays. Available features depend on the connected server.
- **Tests** lets you set a test executable, arguments on separate lines, a project-relative working directory, time limit and output limit. Choose **Run Tests** to see the result. You can cancel a running test.

The verified Pyright build supplies hover information and uses Ruff for formatting and import sorting. It has no inlay hint provider. TypeScript import previews depend on the server returning edits for the current file. Swift references may require indexing a complete Swift package. Swift import sorting is unavailable in this release.

[See Language Packs on Mac](LanguagePacks.png) · [Try Summit Park in your browser](https://atlas.norynsystem.com/#demo-61)

The browser example simulates one project in three languages. Run the height checks and open the failing result. The minimum height is 120 cm. Change the comparison to include someone exactly 120 cm tall, then rerun the tests. The simulation uses sample data in memory. It never runs shell commands, reads local files or installs tools.

### RC 17 measurements for language packs

On one Apple M3 Pro Mac, the Atlas pack runner returned a small Python test result in **79.22 ms** at the median, compared with **373.74 ms** through the VS Code 1.148.0 task API. Each launched the same interpreter, folder, arguments and three tests in alternating order over 30 pairs. Both detected an intentional failure. The timer covers the request through process exit reporting and excludes application startup and drawing. Larger suites may spend most of their time in the tests.

In a separate editor check, preparing a one-character update in a 1 MiB ASCII document took **0.85 ms** at the median, down from **14.52 ms** in Atlas RC 16. It measures line indexing and edit calculation. Server analysis and drawing are outside that timer.

[Timing samples and test setup](benchmarks/rc17.json)

## Project Engine

Use **Navigate → Go to Symbol in Project** to find a declaration across files. You can also open **Search Project** and select **Workspace**. Use the sliders and choose **Engine** to set the declaration cache size, files per batch and refresh delay after a file changes. **Respect nested .gitignore files** applies to project searches by default, including tracked files. Use **Open files** to search your tabs explicitly.

Choose **Navigate → Replace in Project**. Enter the original and replacement text, then click **Preview**. For a literal search you can preserve case. For a regular expression you can expand capture groups. Switch between **Before & after** and **Inline**, select the matches you want and apply them to editor buffers. Review the results before saving. Use **Undo batch** while the affected tabs remain open, unchanged and unsaved.

[Workspace symbols](ProjectSymbols.png) · [Replace preview](ProjectEngine.png) · [Try Relay Maps](https://atlas.norynsystem.com/#demo-60)

In the demo, open **Engine** and toggle **Git ignores**. The root rule hides `vendor/`. A rule inside `src/` hides generated files with one exception. Choose **Workspace** and click a declaration to find its uses, then change the replacement text. The simulation uses small TypeScript samples in your tab. It never reads or writes your files.

### RC 16 measurements on large projects

We used 30 paired trials on an M3 Pro Mac with 100,000 small generated Python files. Each fresh trial started a new process with a warm macOS filesystem cache. The timings exclude UI, typing delay, startup of either IDE and cold storage. They measure these search components on this workload.

Apple M3 Pro, macOS 27.3.1, VS Code 1.148.0. Atlas used 6 readers and 128 files per batch. Each timing cell shows median / p95 milliseconds from 30 rounds.

| Fresh query | Atlas | VS Code bundled ripgrep | rg / Atlas median | Faster Atlas trials |
| --- | ---: | ---: | ---: | ---: |
| Complete, last-file marker | 728.48/1,767.44 | 712.43/1,167.54 | 0.98× | 15 / 30 |
| Complete, varied literals | 724.44/1,405.61 | 702.34/1,134.10 | 0.97× | 17 / 30 |
| First line, early word match | 22.41/32.38 | 303.87/849.49 | 13.56× | 30 / 30 |

With its index ready, Atlas completed varied literal searches in 0.87/3.42 ms, exact filename lookups in 2.33/4.93 ms and delivered the early first line in 0.68/1.51 ms. The retained worker’s first full search took 2,022.25 ms before the warm-up.

With an empty Atlas index, the median time to finish varied one-hit searches was 724.44 ms in Atlas and 702.34 ms in VS Code’s bundled ripgrep. At the 95th percentile the times were 1405.61 ms and 1134.10 ms respectively. A whole-word hit near the start of Atlas’s traversal arrived in 22.41 ms at the median. The first hit depends on where the file appears in each tool’s traversal.

The release run began on AC power. Other activity on the machine included video encoding during sampling. We kept every measured trial, including slower ones. The earlier battery run used the same fixture and parameters before a fix to recognize mixed-case .gitignore changes on case-insensitive volumes. There were no ignore files or writes in this fixture. These were separate runs under different loads, so the timing difference cannot be attributed to the code change or power source alone.

#### Earlier run before the watcher fix

Apple M3 Pro, macOS 27.3.1, VS Code 1.148.0. Atlas used 6 readers and 128 files per batch. Each timing cell shows median / p95 milliseconds from 30 rounds.

| Fresh query | Atlas | VS Code bundled ripgrep | rg / Atlas median | Faster Atlas trials |
| --- | ---: | ---: | ---: | ---: |
| Complete, last-file marker | 499.16/739.11 | 627.36/695.39 | 1.26× | 24 / 30 |
| Complete, varied literals | 504.55/801.48 | 627.80/712.18 | 1.24× | 27 / 30 |
| First line, early word match | 15.91/21.40 | 167.36/454.30 | 10.52× | 30 / 30 |

With its index ready, Atlas completed varied literal searches in 0.53/1.17 ms, exact filename lookups in 2.05/2.68 ms and delivered the early first line in 0.55/0.75 ms. The retained worker’s first full search took 1,913.51 ms before the warm-up.

### RC 16 workspace API comparison

A second test sent 30 different whole-word queries to VS Code’s workspace search API and Atlas on the same 100,000 generated files. A test extension measured time to the first result and completion. Each pair looked for exactly one known match in a different file. Both engines had to return the correct file, line and preview.

Atlas started a new process with an empty index for every query, including process launch, output delivery and exit in the complete time. VS Code stayed open in a temporary profile. The test timed its proposed `workspace.findTextInFiles` API through the first callback and promise resolution. It includes the provider and extension communication costs. Neither test measured a rendered row, keyboard input or cold storage.

Each cell shows median / p95 milliseconds. The pair order alternated after an excluded warm-up.

| Workspace request | Atlas | VS Code API | Faster Atlas trials |
| --- | ---: | ---: | ---: |
| First result | 523.53 / 936.00 | 938.52 / 2,072.34 | 30 / 30 |
| Complete | 857.09 / 1,186.24 | 938.64 / 2,072.66 | 26 / 30 |

## Editor & Search

Open **Editor Settings → Core → Speed** and choose Large files, Balanced or Detailed. Adjust the analysis limit, delay and outline size for your project. Each split can color the visible part of a large document independently.

Open the **Speed** tab in search to tune indexing, capacity, 1–12 workers, typing delay, streaming and timing details. Under **Prepare on open**, choose **On demand**, **File names**, **Names & text** or **Text & symbols**. Preparing content reads eligible files in the background. Building a content index takes time and memory up front. Subsequent literal searches can skip files that cannot contain the query.

Text files over 2 MiB open in a read-only viewer. Start with Find or jump to a line or byte offset. Change the page size from 16 to 128 KiB, wrap long lines and choose Glass, Graphite or Paper.

[See project search](ProjectSearch.png) · [See the viewer on Mac](LargeViewer.png) · [Try Beacon Relay](https://atlas.norynsystem.com/#demo-59). The simulation uses in-memory files and a generated log. Reset or switch demos to clear edits. Its controls illustrate the workflow and do not measure Mac performance.

### RC 15 measurements on large projects

On a single M3 Pro Mac, we tested 100,000 small generated Python files with one expected match per query. These are medians across 30 trials with the filesystem cache warm. The Atlas probe uses six readers. The comparison uses the ripgrep executable bundled with VS Code 1.148.0 for text and its workspace.findFiles extension API for filenames.

| Operation | Atlas | Comparison |
| --- | ---: | ---: |
| Find one marker, including a fresh Atlas index | 815.55 ms | 615.22 ms |
| Vary the literal query with the Atlas index ready | 0.47 ms | 625.08 ms |
| Look up an exact filename with the Atlas index ready | 1.56 ms | 73.79 ms |

Indexing costs time and memory up front. The warm results show why indexing helps when you run multiple searches in the same project. They exclude typing delay, results rendering and preview loading. Broader matches, larger files and regular expressions can perform differently.

The three-pane Atlas debug test reduced p95 insert and offscreen redraw time on a 1 MiB file from 98.52 ms in RC 14 to 4.35 ms in RC 15. These component measurements do not establish a speed advantage for a whole IDE.

## Unified Workbench

Open **Pane → Unified Workbench** (⌃⌥W). Start with **Code**, **Debug** or **Review**. Place Actions, Problems, Symbols, Snippets and Open Editors on the left, right, bottom, in an editor tab or in a detached window. Pick Glass, Graphite or Paper, toggle compact spacing and save up to 12 custom layouts per project and display.

Follow a failure in the Actions log. Check the path and source revision before editing. When the file differs, inspect the failed revision read-only. Use **Return to Failure** (⌃⌥J) to revisit the log. If you’ve since switched jobs, choose **Current** to get back to the active job.

Open **Editor Recovery** (⌃⌥K) to turn on local checkpoints for the project. Recovery starts off. Drafts are unencrypted local files outside the project. Exclude sensitive paths in Settings. Atlas waits 750 ms by default to checkpoint an edit and keeps interrupted drafts for seven days. Both settings are adjustable. Review the status before relying on a checkpoint. After an interruption, reopen the project to compare your draft with disk, restore unsaved changes or save a separate copy.

[See the Mac workbench](Workbench.png) · [Try Orbit Checkout](https://atlas.norynsystem.com/#demo-58). This browser simulation uses two panels and in-memory sample files. Resetting or leaving the demo clears every draft and checkpoint.

## GitHub Release Studio

Choose **Git → GitHub Release Studio** (⌃⌥T). Explore **Orbit Desktop** to compare v2.4.0 with v2.3.0. Inspect the files that changed and see which builds people downloaded. Check a sample archive against its SHA-256 digest and see what happens when the bytes differ.

Sign in to GitHub.com with GitHub CLI to connect your own repository. Inspect a release, compare tags or open its workflow runs. When a digest is available, choose a downloaded file to check it on your Mac. A matching digest confirms that the bytes match the release asset. You still decide whether to trust the publisher.

Review the target repository, existing tag, commit and release notes before confirming a draft. Publish separately on GitHub.

[See GitHub Release Studio on Mac](ReleaseStudio.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-57). The simulation only uses sample data in your tab. It never reads files or contacts GitHub’s API. Resetting or changing demos discards your edits.

## GitHub Actions Studio

Choose **Git → GitHub Actions Studio** (⌃⌥A). Start with **Orbit Checkout** and select **Checkout CI #248**. The unit test expects free shipping on an order of exactly £50. Inspect the log, find the £5 charge and see why the deployment was skipped. Retrying the same revision reproduces the failure. Compare the corrected commit in run **#249**.

For live runs, use the GitHub CLI (`gh`) signed in to github.com and connect to an `owner/repository`. Search runs, follow active jobs, inspect steps and artifacts, and investigate failures. Customize the layout, display and refresh settings. Treat logs as sensitive even when common secrets are masked. Review the account, repository, commit, attempt and scope before confirming a rerun. Rerunning jobs may trigger deployments and use billable minutes.

[See GitHub Actions Studio on Mac](ActionsStudio.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-56). It uses sample data in this tab and never runs a workflow on GitHub.

## Pull Request Studio

Choose **Git → Pull Request Studio** (⌃⌥P). Try Beacon Maps offline. Open pull request **#128**, compare the route change with the tests and read the comment about keyboard focus. Inspect the failing accessibility check before you decide whether to request changes.

For a real repository, sign in to GitHub.com using the GitHub CLI (`gh`). Connect to an `owner/repository`, select a pull request and inspect the files, checks and conversation. Adjust text size, density and glass appearance. Choose a comment, approval or request for changes. Check the account, destination, revision and message in the preview. Real drafts and file marks are saved in plain text on this Mac per account, repository, PR and revision. Add up to 20 notes on individual lines of complete patches. Each note is limited to 4 KiB. Confirm only when you want to submit the review on GitHub. If delivery is uncertain, inspect the request on GitHub before unlocking the draft and preparing another preview.

[See Pull Request Studio on Mac](PullStudio.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-55). The browser example works with sample data in this tab. Test what happens when another commit arrives before confirmation. Switching demos or resetting clears the example.

## Review Studio

Choose **Git → Review Studio** (⌃⌥V) from Home to open Harbor Cart. Compare the `free-shipping` branch with `main`. The shop promises free shipping from £50, but line 5 of `shipping.py` tests `total > 50`. Check the exact boundary, leave a blocking note and inspect the checkout and tests before recording your verdict.

In your own project, compare the two branch tips or start from their common ancestor to isolate the incoming changes. Switch between split and unified diffs. Follow a thread, reply and resolve or reopen it. Mark each file reviewed. Approval requires every file to be reviewed with no open blockers. You can also request changes. A change to your notes or reviewed files returns the decision to Draft. Atlas keeps your reviews locally for the exact revisions you compared. Export Markdown to share your findings. The verdict never posts to GitHub.

[See Review Studio on Mac](ReviewStudio.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-54). The simulation uses sample changes in this tab. Switching demos or resetting the example clears your notes.

## Merge Studio

Choose **Git → Merge Studio** (⌃⌥M) from Home to open Aurora Mail in a temporary Git repository. In `digest.py`, keep the current delivery hour of 9 from `main` and the incoming limit of three stories from `weekend`. Inspect both functions in the preview, save the file, then review it before staging. To start over before staging, use **Restore original**. The footer has a separate conflict. You decide when to commit.

In your own project, open a UTF-8 text file that Git marks as unmerged. Search the conflicts, adjust the panels and compare the two branches. Choose either side, combine both sides in either order or edit a block by hand. A diff3 conflict also includes the common base. Apply choices in batches or undo and redo individual decisions before saving.

[See Merge Studio on Mac](MergeStudio.png) · [Try the simulation in your browser](https://atlas.norynsystem.com/#demo-53). The simulation works with one example file in memory. It never reads your files or runs Git.

## Git Studio

Choose **Git → Git Studio** (⌃⌥G) from Home to open the temporary Firefly repository. From a project, choose **Try Firefly** in the repository menu. Follow the night surcharge through a merge, pin a commit to compare revisions and use line blame to find where a change began.

The working copy of `fare.py` increases the airport fare from £12 to £14 and the night surcharge from £3 to £4. Stage only the airport change, check the staged patch, then unstage it. Both edits stay in the file. You can also create a local branch at a selected commit without switching branches.

[See Git Studio on Mac](GitStudio.png) · [Simulate the review in your browser](https://atlas.norynsystem.com/#demo-52). The simulation uses five example commits. It never reads your files or runs Git.

## Universal Debugger

Choose **Develop → Universal Debugger** (⌃⇧⌘J). Use LLDB for native code, a Python interpreter with debugpy installed or another trusted local debug adapter that supports the Debug Adapter Protocol over standard input and output. Review your launch settings before running a project.

In the [Checkout simulation](https://atlas.norynsystem.com/#demo-51), the cart qualifies for a $10 discount at $100. Step over the calculation, inspect the total and switch frames. Click a line number to toggle a breakpoint. Change the comparison to `>=` and run the same cart again. The simulation stays in your browser.

[Download Checkout for C and Python](https://atlas.norynsystem.com/Checkout.zip) · [See Universal Debugger on Mac](Debugger.png) · [Compare two live pauses](Compare.png)

Click **Debug** on Home for a temporary example, or open the downloaded folder and right-click a source file to debug it. Set a breakpoint on line 6 in C or line 4 in Python. Pin your first pause under **Stops**, continue with **F5**, then choose **Compare**. The $100 order missed its discount. Adjust the comparison and rerun it in your downloaded copy.

The app launches local programs. It does not attach to running processes. Adapters are installed separately. Native debugging needs Apple’s developer tools with LLDB DAP and may require macOS Developer Tools permission. Watches can execute code. Review launches and expressions before running them. Stop history stays in memory.

## Visual App Builder

Open **Develop → Visual App Builder** (⌃⇧⌘V) and try Orbit. On the **Today** page, select **Today’s orbit** in **Design** and change the title in **Layer**. Set your colors in **Theme** and compare the generated code in **Source** and **Changes**.

Choose **Play**, add a habit and tick it off. Watch the progress ring update. Leaving Play resets the trial. Choose **Save Design…** to keep an editable JSON file. Export HTML to run your app in a browser. An unchanged HTML export can reopen in Builder because it contains the design. Keep your JSON copy if you hand-edit the HTML.

[Try the browser simulation](https://atlas.norynsystem.com/#demo-50) · [See Visual App Builder on Mac](Builder.png) · [Run the exported Orbit app](https://atlas.norynsystem.com/Orbit.html) · [Get the editable design](https://atlas.norynsystem.com/Orbit.atlasapp.json)

## Atlas Intelligence 2.0

Choose **Navigate → Atlas Intelligence 2.0** (⌃⇧⌘G). If you have a project open, pick **Try Constellation** from the project menu. The sample asks to rename `marker` to `glyph`. It marks `sky/guide.py` and `sky/chart.py` as editable and keeps `test_sky.py` read-only. Follow the definition through the import and the call. Inspect the plan and the three proposed changes across two files. Review and apply them. Choose **Review tests** to inspect the commands and run the three Python tests with Python 3 installed. Try undo to restore both originals.

**Scout** locates references. **Builder** proposes edits to files you unlock. **Reviewer** checks the original sources for risks. In your own project, save the files first, select up to 24 sources and enter a goal. Press Return in Context to search file contents. Review the diff carefully. A lexical rename can affect unrelated identifiers in other scopes.

Use **Customize** to choose the active roles, code size, glass, color palette, file budget and test timeout. Offline mode uses search and built-in operations like `Rename marker to glyph`. For open-ended tasks, choose an available Apple model or a Chat Completions server per agent. Review each request before sending it. A server can store or forward data. Cloud transfers require an additional approval. Only run commands from projects you trust.

[See Intelligence 2.0 on Mac](Intelligence2.png) · [Try the two-file rename in your browser](https://atlas.norynsystem.com/#demo-49)

## Download project tools

[See the native Tool Gallery](ToolProviders.png) · [Download tools for Atlas](https://atlas.norynsystem.com/#tools) or inspect each package here. The Mac Extension Engine includes all six tools. [Extensions](https://atlas.norynsystem.com/#extensions) on all three desktops also offers Record Forge. Star commands in **Workflows** and filter by availability. Use **… → Review Update…** to inspect a new JSON file for the same tool or restore the previous version with **Roll Back**. Both actions clear all permissions.

- [Line Works](tools/LineWorks.json) — Sort blocks, convert indentation, find merge and task markers, view document statistics and list Markdown headings.
- [Test Lens](tools/TestLens.json) — Filter and copy results from existing flat TAP or Jest JSON reports. It reads the active document without running test binaries.
- [Clean Lines](tools/CleanLines.json) — Find trailing spaces and review a cleaned-up file.
- [JSON Lens](tools/JSONLens.json) — Find duplicate keys, then format or compact JSON.
- [Duplicate Radar](tools/DuplicateRadar.json) — Spot repeated blocks of code in the active file.
- [Name Craft](tools/NameCraft.json) — Compare six naming styles for a selected identifier.

Open a project and choose **Develop → Extension Engine 2.0**. Choose **Gallery** for a bundled copy, or **New Tool → Import JSON…** for a downloaded package. Review the script, commands and requested permissions before installing. Grant only the access you want for this project and choose **Run**. The Mac Extension Engine uses Atlas JSON packages. To inspect a VSIX, open [Extensions](https://atlas.norynsystem.com/#extensions) on any desktop.

### JSON formatting proposals

The [performance dial](https://atlas.norynsystem.com/#performance/format-1024) compares seven document sizes. Each pair used the same compact JSON and produced identical UTF-8 text. Atlas ran JSON Lens in a fresh sandbox process using the RC 21 executable. VS Code used its built-in JSON provider, which also works to minimize edits. These numbers exclude review, application and rendering.

[Raw samples](benchmarks/rc21.json) · 30 alternating pairs per size after four warm-ups · Apple M3 Pro · VS Code 1.148.0

| Records | Input bytes | Changed lines | Atlas median (ms) | Atlas p95 | VS Code median (ms) | VS Code p95 | VS Code edits |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 | 411 | 55 | 48.36 | 58.63 | 2.26 | 20.21 | 81 |
| 16 | 1,659 | 211 | 47.06 | 50.36 | 2.98 | 3.71 | 321 |
| 26 | 2,703 | 341 | 49.39 | 110.72 | 3.96 | 5.41 | 521 |
| 128 | 13,461 | 1,667 | 54.14 | 66.29 | 12.83 | 14.73 | 2,561 |
| 256 | 27,370 | 3,331 | 60.59 | 77.36 | 23.20 | 26.07 | 5,121 |
| 512 | 55,189 | 6,659 | 64.35 | 74.88 | 1008.75 | 1010.29 | 1 |
| 1,024 | 110,899 | 13,315 | 87.67 | 96.89 | 1015.40 | 1020.38 | 1 |

## Workspace Canvas

Choose **Canvas** on Home to try the local Constellation example. From a project, choose **Pane → Workspace Canvas** (⌃⇧⌘W). Place `sky/catalog.py`, a local Orion chart, a terminal and the code diagram side by side. Copy the test command and choose **Start Shell** to run it yourself. The chart reads your star data without executing Python.

Move and resize panels, use the minimap to find them again and choose Fit to see the full arrangement. Pinch or Command-scroll to zoom. Option-scroll to pan. Toggle grid snapping and undo or redo layout changes. Atlas remembers panel geometry and the view for each folder.

[See the Mac canvas](Canvas.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-48). The simulation uses sample panels and runs no commands. In the demo, focus a panel and use the arrow keys to move it. Hold Shift with the arrows to resize it. Press Enter to zoom in or 0 to fit all panels.

## Fix & Verify

Open **Fix & Verify** from Atlas Home or **Develop → Fix & Verify** (⌃⇧⌘F). With no current test failure, Atlas opens Beacon in a temporary copy and runs three tests with Python 3 on your Mac. If the latest project failure opens instead, choose **Try Beacon**. The service should open on weekdays only, but the Saturday test finds it online. Monday is day zero, so changing `weekday < 6` to `weekday < 5` excludes Saturday. Compare both versions of `beacon.py`, apply the edit and run all three tests. Undo the change to return to the original file.

In your own project, select a failed test in **Test Lab** or a failed stage in **Pipeline Studio**, then choose **Fix & Verify**. Atlas can suggest a correction for supported Python assertions. For other languages or ambiguous failures, select the implementation file and edit it directly. Review the changes before applying them to disk. Run the entire suite or focus on the failed test and any others you select. For a pipeline, rerun the affected branches or the full pipeline. Review the commands before verifying because they run with your Mac account’s permissions.

Arrange the original and draft in columns or rows, or focus on the draft. Adjust the tint, text size, line wrapping and sidebar. If the file changes during verification, Atlas flags the result as stale. Undo checks that the file still matches the applied edit to protect later changes.

[See Fix & Verify on Mac](Fix.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-47). The simulation uses sample data in your tab. It never opens local files or runs Python.

## Pipeline Studio

Open **Develop → Pipeline Studio** (⌃⇧⌘P) on Mac. In the Aurora example, **Prepare** creates a page. **Test** checks the title and **Audit** checks the viewport tag. **Bundle** needs both checks to pass. Turn on **Break a test** and choose **Run**. Inspect the failure, turn the fault off and choose **Retry failed**. Prepare and Audit keep their results.

For your own project, link stages to local tasks, set dependencies and choose how many stages can run at once. Review each command before running it with your Mac account’s permissions. Export a plan as JSON to share its structure. The recipient connects stages to their own tasks.

[See Pipeline Studio on Mac](Pipeline.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-46). The browser example uses sample results and never runs shell commands.

## Atlas Home

Press **⌃⇧⌘B** from a project to open **Workspace → Tool Launcher**. Type “SQLite” and press Return to open Database Studio. Choose Build, Debug or Deliver, or duplicate a starter and name it for your own workflow. Pin up to 12 tools and arrange them in Grid, List or Compact view. Hide recent project paths before sharing your screen.

Choose **Recovery** on Home to save a checkpoint of your launcher, appearance, editor and shortcut settings. Restore a checkpoint and use **Undo last restore** if you change your mind. Keep separate backups of your source files.

[Try the browser simulation](https://atlas.norynsystem.com/#demo-45) with sample tools. In this demo, select a pinned tool and use the arrows, or press Option and ↑ or ↓ while the tool has focus. Profiles last only while this example is open. Resetting or switching demos clears them.

## Dispatch Lab

On Home, choose **Try Dispatch Lab → Record Checkout**. Two £25 flasks qualify for free shipping, so why is the total £55? Follow the SQLite product lookup into the Swift comparison. Change **Over** to **At least** and choose **Replay Checkout**. Compare the new total with the original and export a reproducible case. This sample runs offline on your Mac.

[See the checkout trace](Dispatch.png)

## Infrastructure Studio

Open **Develop → Infrastructure Studio** (⌃⇧⌘K) and choose **Try Summit** to rehearse offline. Change the number of replicas, CPU or memory for `summit-api`. Choose **Preview Changes**, check the before and after values, then confirm the deployment. Inspect the logs and history, or restore an earlier revision.

For a real local deployment, start Docker Desktop and choose an image you already have on your Mac. Run up to four replicas of one service. Each published replica gets its own temporary port on 127.0.0.1. Review the plan before confirming. You can also export a Kubernetes Deployment as JSON for review. Atlas does not connect to a cluster.

[See Infrastructure Studio on Mac](Infrastructure.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-44)

## Multiplayer Workspace

Open **Develop → Multiplayer Workspace** (⌃⇧⌘M) and choose **Try Pairing** to practice with `Route.swift`. Interrupt the connection, then reconnect. Edits to different lines can merge automatically. When both people change the same value, review the two drafts before choosing what to keep.

When you host a room on your Mac, share the invitation privately with someone who can reach your Mac directly. Approve each guest as a Viewer or Editor. The shared draft includes unsaved text, so check it for sensitive details before you share. Revoking access stops future updates. Guests can keep a copy of text they already received. In a project, choose **Review & Apply** to bring a change into your editor. Save the file separately.

[See the Mac workspace](Multiplayer.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-43)

## Extension Engine 2.0

Choose **Develop → Extension Engine 2.0** (⌃⇧⌘X) on Mac and select **Try Trailhead**. This sandboxed JavaScript extension can report diagnostics, but starts without permission to read the active document. Grant read access and run it on `Route.swift`. You should see two TODOs and one FIXME. Change the marker to FIXME and the severity to Error, then run it again to isolate the single FIXME.

Choose **Test Recovery** to watch Atlas restart the worker and check its health. Uninstall Trailhead and choose **Try Trailhead** again to start with fresh settings. New extensions you install start with permissions off.

[See Extension Engine 2.0 on Mac](Engine.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-42)

## Test diagnosis

Choose **Navigate → Atlas Intelligence 2.0 → Test diagnosis** (⌃⇧⌘G) on Mac and open **Try Beacon**. A service that should only open on weekdays returns `online` on Saturday. Check the failing test against `beacon.py`. Since Monday is day zero, the condition `weekday < 6` includes Saturday. Review the change to `weekday < 5`, apply it and rerun the tests. Undo restores the original condition.

Analysis starts locally. On supported Macs you can also use an on-device model. You can connect a model server on your Mac through loopback or opt into cloud access. Inspect the destination and request before each send. Use only trusted test commands, review code changes and keep sensitive values out of model requests.

[See Atlas Intelligence on Mac](Intelligence.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-41)

## Time Travel Debugger

Open **Navigate → Time Travel Debugger** (⌃⇧⌘T) on Mac and choose **Try Checkout**. Two runs of `checkout.py` show why the same order came to $113 in one run and $125 in another. Choose **First Difference** to see where the discount changed from $12 to $0. Step back to inspect the calculation. Line events show values just before that line executes.

To capture your own run, choose **Record Python…**, pick a trusted script, choose local names to record and enter any arguments one per line. **Run & Record** executes the script with your account permissions. **Pin Baseline** to compare it with another run. Keep exported `.atlas-time.json` files private if they contain sensitive values.

The recorder follows the main thread in the Python entry file. Unrecorded values stay unavailable. Moving backward revisits snapshots and leaves files, network requests and other side effects unchanged.

[See Time Travel Debugger on Mac](TimeTravel.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-40)

## Runtime Explorer

Open **Navigate → Runtime Explorer** (⌃⇧⌘R) on Mac. Choose **Try Relay** and click **Track parcel**. Relay runs a local parcel lookup with a web button, a Python API and SQLite. Choose **Delay** or **Failure** and run it again to see where the time went or where the query failed.

Switch between the timeline and flow diagram. Select a stage to inspect its timing and choose **Open Source** to jump to the recorded line. You can adjust the palette, stage labels, filters, zoom and panel placement.

For your own project, import an instrumented OTLP JSON export or follow updates to a local trace file. The action needs recorded parent links to connect the stages. Include source locations to enable line navigation.

[See Runtime Explorer on Mac](Runtime.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-39)

## API Studio

Choose **Navigate → API Studio** (⌃⇧⌘A). Harbor comes preloaded on first launch. To add the examples later, use **+ → Add Harbor Samples**.

1. In **Replay**, press **⌘Return** to try the delivery list over REST, look up `HBR-204` with GraphQL and follow two text messages over WebSocket. **Replay All** (⇧⌘Return) checks the collection against local fixtures without contacting a server.
2. Change the GraphQL ID to `HBR-208` and replay the request. A saved response for a different ID cannot satisfy it. In the browser demo, use **Restore example** to go back.
3. Press **⌘S** to save locally. Use **Share** to preview the collection and export a JSON file of templates. Credentials and saved responses stay out of the file. Atlas can recreate the original built-in examples on the receiving Mac.

Use **Live** in the Mac app only when you intend to contact an endpoint. Atlas supports HTTPS for REST and GraphQL and WSS for text WebSocket exchanges. Unencrypted HTTP and WS are limited to loopback addresses.

[See API Studio on Mac](API.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-38)

## Database Studio Pro

Choose **Navigate → Database Studio Pro** (⌃⇧⌘D), then **Try Market** or open a local SQLite file.

1. Follow a relationship on the map. Add, edit or remove a foreign key, and choose what happens when a parent key changes or a row is deleted.
2. Review the forward and reverse SQL. Test the migration on a private copy, check the result and roll it back. Atlas leaves the original database untouched.
3. Export the scripts for review. Customize the map and pin table positions for the next session.

[See Database Studio Pro on Mac](Database.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-37)

## Live UI Inspector

Press **⌘N**, choose **Web Starter** and click **Create**. Run **Serve Website**, then open **Run → Live UI Inspector** (⌃⇧⌘I). Select **Night view** on the Ridgeline page and jump to its button on line 42 of `index.html`. Pick **Blue hour** to inspect the heading on line 53.

- Check the element’s dimensions, padding and computed styles. Copy its selector, browse related elements or customize the highlight and guides.
- Pin a measurement, then try temporary changes to typography, padding, corners, opacity and colors. Compare the result and copy the CSS you want. Changes clear when you select another element or stop inspecting.
- In your project, add `data-atlas-component="Hero"` to identify a component and `data-atlas-source="src/Hero.tsx:21:3"` to point to its file, line and column.
- For compiled code, use a generated location such as `data-atlas-generated="dist/app.js:1:5"` with a local v3 source map. In the browser simulation, switch off **Source map** to see how inspection works without a source link.

[See the Mac inspector](Inspector.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-36)

## Visual Code Explorer

Choose **Navigate → Visual Code Explorer** (⌃⇧⌘E), then **Try Prism**. If you already have a project open, look in the folder menu. Start at `legend` in `main.py` to see how Prism builds a color palette and picks a foreground for each swatch.

- Follow a caller to see where it uses the function. Follow a callee to see what happens next. Jump to a definition or a call site to inspect the source.
- Narrow the graph by direction and depth. Choose **Find call path** (⌥⌘P) and search for `ratio` to trace how `legend` reaches the contrast calculation.
- In your own workspace, connect a compatible language server and choose **Verify**. A **verified** link matches a reference from that server. An **inferred** link comes from static analysis and can be wrong. The graph does not record runtime execution.
- Customize the graph and scan rules in **Settings**. Save your code and press **⌘R** to rescan. Export the visible graph as a PNG or the full index as JSON.

[See the Mac explorer](Explorer.png) · [Try the browser simulation](https://atlas.norynsystem.com/#demo-35)

## Interface 2.0

Open Summit, then choose **Pane → Saved Layouts** with **⌃⇧⌘L**. Choose **Add Coding & Debugging**. Coding keeps your explorer on the left. Debugging opens Problems on the right and the debugger below without running any code.

[See the saved layout controls](Layouts.png) · [Try the browser demo](https://atlas.norynsystem.com/#demo-34)

- Save your own split, tabs, sidebar, debugger or console, and web panel. Choose **Keep window**, **This display** or **Saved display**. A missing monitor falls back to your current one.
- Use **Pane → Switch Layout** or right-click **Layout** on the toolbar. Press **⌃⇧⌘[** and **⌃⇧⌘]** to cycle. Change these keys in Atlas Studio.
- Tab to a divider, press plus or minus to resize and Return to reset. The pane dividers also accept arrow keys along their split.

## Try IDE Core 2.0

- Open `Sources/main.swift` in Summit. Select `elevation` and press **⌃⌥D**. Type `height` to edit all seven matches, then **⌘Z** to undo once.
- Option-click to add or remove cursors. **⌃⌘G** adds the next match. Escape returns to one cursor.
- [Fold a block](Fold.png) with the gutter chevron or **⌃⌥F**. The same file can stay expanded in another pane.
- Open [IDE Core tools → Customize](Cursors.png) for matching, folding, semantic colors, undo depth and analysis limits. Start a compatible language server under **Develop → Language Servers** for semantic colors.

This repository hosts the download page and desktop previews. The Mac app includes bundled sample code, support tools and third-party notices in the app’s Resources folder. The optional Linux desktop image is separate.

## Website development

Website tag `web-v2.0.0-rc.36` accompanies the desktop previews `v2.0.0-rc.36`. GitHub Pages serves this directory as a static site. To preview the site locally, run `python3 -m http.server 8000 --bind 127.0.0.1` here and open `http://127.0.0.1:8000/`. Hover over each of the three glass pieces to tilt it and move the highlight. Click or tap for a brief flash. The pause button and system motion preference control the decorative animations.

The emblem uses three pre-rendered WebP layers. Pointer movement tilts each piece with CSS transforms and moves a small highlight. The page uses native scrolling and intersection observers, with no WebGL renderer or continuous animation loop.

The tour pins four Mac screenshots on desktop and uses chapter controls on smaller screens. The window grid loads WebP previews from `media/screens` as they approach the viewport. Select a window to see the entire screenshot, browse with the arrow keys or open the original PNG. The performance dial reads [results.json](benchmarks/results.json). For paired results the speed ratio is comparison time divided by Atlas time. The other tests show elapsed milliseconds. Both bars use the longer duration as the full width. The table lists every test. Try [a slower search](https://atlas.norynsystem.com/#performance/search-varied) and [a standalone preview](https://atlas.norynsystem.com/#performance/viewer/p95).

The [timeline](https://atlas.norynsystem.com/#history) shows public commits to this downloads repository. It checks the public GitHub API once as the timeline approaches the viewport. If the request fails, the page uses a bundled snapshot. The [closing section](https://atlas.norynsystem.com/#finish) opens the same Mac download dialog as the header.

To check performance after a change, open the homepage with a fresh cache. Check that the demo bundles load only when you approach the playground or follow a demo link. Try a direct link to [Language Packs](https://atlas.norynsystem.com/#demo-61) and check that the correct demo opens. On desktop, the feature list should scroll within its panel without moving the sections below it.
