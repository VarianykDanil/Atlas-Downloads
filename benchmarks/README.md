# Atlas performance measurements

[Explore the timings on the website](https://atlas.norynsystem.com/#performance) · [Download the chart data](results.json?v=75.1)

Noryn System Ltd measured individual Atlas operations. Each comparison uses the same machine for both tools. Hardware and load differ across platforms and runs, so these timings describe the named task on that system.

Times are **median / 95th percentile in milliseconds** unless otherwise indicated. Lower is faster. We exclude warm-ups where used and take the nearest rank for p95. A dash indicates a standalone Atlas timing. The website calculates the dial from unrounded values.

## RC 31 TSX completion

Atlas returned suggestions sooner than VS Code 1.148.0 in all 180 **warm** requests. Both providers returned the same four expected names and made the correct insertion edits in every pair. The initial warm-up was slower in Atlas on Mac and Windows.

We tested two TSX files on each system. The larger one adds 128 declarations to the same example. Each cell shows the median / p95 response time in milliseconds across 30 measured pairs. Follow the system links for the individual requests, including the excluded warm-ups.

| System | Small file · Atlas | Small file · VS Code | Larger file · Atlas | Larger file · VS Code |
|---|---:|---:|---:|---:|
| [macOS 27.3.1 · M3 Pro](rc31-mac-completion.json) | 0.38 / 0.63 | 6.15 / 11.54 | 1.55 / 1.90 | 12.53 / 16.60 |
| [Windows Server 2025 · x64](rc31-windows-completion.json) | 0.78 / 3.21 | 15.83 / 35.10 | 1.96 / 3.28 | 21.23 / 38.47 |
| [Ubuntu 24.04 · x64](rc31-linux-completion.json) | 1.45 / 4.76 | 42.05 / 410.02 | 2.73 / 8.34 | 38.69 / 61.76 |

We changed the imported names, saved the file, waited 120 ms and requested members after a dot. The providers took turns going first. We timed the Atlas language worker through its decoded response and the VS Code completion command through its reply from the bundled TypeScript 6.0.3 provider. These figures exclude typing, the 120 ms wait and drawing suggestions. Windows and Linux used separate GitHub-hosted machines.

### The first completion request

The harness excluded one warm-up per file. The first warm-up used the small file. VS Code had already produced a document outline before the test started the Atlas worker. These single observations include different amounts of initialization, so they cannot establish typical cold-start latency.

| System | First warm-up · Atlas | First warm-up · VS Code |
|---|---:|---:|
| Mac | 14.49 ms | 11.18 ms |
| Windows | 3,015.65 ms | 69.01 ms |
| Linux | 14.64 ms | 63.90 ms |

The Windows app now starts the worker when you open a supported file with automatic dot suggestions on. In a separate Windows app test, typing the first dot in the TSX sample took 91 ms to show a selectable suggestion. This single measurement includes drawing the popup. It has no paired VS Code result.

The Linux small-file median for Atlas rose from 0.78 ms in RC 30 to 1.45 ms here. The VS Code median also rose, from 23.46 ms to 42.05 ms. Runner load can change between tests, so these runs alone cannot isolate the effect of a code change.

## RC 31 first search

We queried each tool once per fresh process, with no warm-up queries. Each pair searched for `router` among the same 20,000 generated files. Both tools returned all 1,000 expected paths in all 90 pairs. The operating system retained its filesystem cache. We alternated which tool ran first.

| System | Atlas | VS Code file API | Atlas finished first | Atlas first batch |
|---|---:|---:|---:|---:|
| [Mac · M3 Pro](rc31-mac-search.json) | 13.29 / 20.11 | 47.22 / 71.87 | 30/30 | 1.25 / 2.28 |
| [Windows Server 2025 · x64](rc31-windows-search.json) | 31.21 / 51.14 | 659.39 / 1,203.00 | 30/30 | 10.46 / 17.73 |
| [Ubuntu 24.04 · x64](rc31-linux-search.json) | 26.93 / 28.68 | 413.79 / 673.56 | 30/30 | 0.94 / 0.97 |

The paired columns measure milliseconds from query to full results. Atlas ran its production filename lookup in a probe. VS Code 1.148.0 ran `workspace.findFiles` in its extension host. The last column measures when Atlas first had a matching batch available. We excluded process launch, editor startup and screen rendering. These tests cover one filename query. They do not measure searching file contents or whole-editor speed.

The first Windows pair took 353.37 ms in Atlas and 865.71 ms in VS Code. That sample is included. Atlas’s Mac and Linux medians were higher than the earlier RC 26 values of 11.05 ms and 26.23 ms. The Windows median was lower than the earlier 40.46 ms. The timing comparisons against VS Code use the same machine within each pair. Runs on different dates have different conditions.

## RC 30 TSX completion

Atlas returned suggestions faster than VS Code 1.148.0 in all 180 paired requests for members of imported objects. Both tools returned the four expected names and insertion edits each time.

Each cell shows **median / p95 in milliseconds** for 30 warm requests. The larger file adds 128 declarations to the same TSX example. Select a system to see its raw samples.

| System | Small file · Atlas | Small file · VS Code | Larger file · Atlas | Larger file · VS Code |
|---|---:|---:|---:|---:|
| [macOS 27.3.1 · M3 Pro](rc30.json) | 0.67 / 0.91 | 8.67 / 31.31 | 3.37 / 4.96 | 11.32 / 15.11 |
| [Windows Server 2025 · x64](rc30-windows.json) | 0.81 / 2.55 | 17.21 / 68.87 | 5.38 / 7.78 | 25.05 / 173.70 |
| [Ubuntu 24.04 · x64](rc30-linux.json) | 0.78 / 3.57 | 23.46 / 258.06 | 5.56 / 10.44 | 35.36 / 59.56 |

We changed the import aliases, waited 120 ms after each edit and alternated which tool ran first. We timed the Atlas worker’s reply and the VS Code completion command using bundled TypeScript 6.0.3. We excluded one warm-up per case. Windows and Linux ran on separate GitHub-hosted machines.

These timings cover two examples with the language services already running. They exclude startup, typing and drawing suggestions on screen. They cannot predict overall editor speed or performance in other languages.

## RC 26 first search

We started 30 fresh pairs of processes per platform, alternating which ran first. All 90 pairs returned the same 1,000 paths for `router` among 20,000 files. Numbers below are **median / p95 milliseconds**. The first two columns measure query submission to complete results. The last timing column shows when Atlas first found a matching batch, before drawing it.

| Desktop | Atlas | VS Code file API | Atlas finished first | Atlas first batch | Data |
|---|---:|---:|---:|---:|---|
| Mac | 11.05 / 15.84 | 43.36 / 72.42 | 30/30 | 1.03 / 1.61 | [Samples](rc26-mac.json) |
| Windows | 40.46 / 65.47 | 350.56 / 493.84 | 30/30 | 16.88 / 23.14 | [Samples](rc26-windows.json) |
| Linux | 26.23 / 40.38 | 396.32 / 774.86 | 30/30 | 0.94 / 1.35 | [Samples](rc26-linux.json) |

Atlas ran its production lookup code in a probe. VS Code ran `workspace.findFiles` in its extension host. The operating system cache stayed warm. We excluded startup and screen rendering. The raw reports include preparation times and per-process memory. An Atlas worker and a VS Code extension host perform different jobs, so these figures cannot establish whole-editor startup or memory use. On the Mac, other builds overlapped part of the run.

We used an Apple M3 Pro with macOS 27.3.1 and VS Code 1.148.0, plus separate GitHub-hosted x64 runners with Windows Server 2025 and Ubuntu 24.04 running VS Code 1.151.1. The comparison applies to this workload on each machine.

### Eight different queries in open processes

The second test repeats the RC 25 procedure. Each process stays open for 30 rounds of eight queries. Atlas rebuilds the inventory for each query. This set also covers rare matches and a missing name.

| Desktop | Atlas | VS Code file API | Atlas finished first | Data |
|---|---:|---:|---|
| Mac | 7.43 / 9.43 | 21.95 / 27.73 | 240/240 | [Samples](rc26-mac-mixed.json) |
| Windows | 29.42 / 46.80 | 79.28 / 152.41 | 238/240 | [Samples](rc26-windows-mixed.json) |
| Linux | 24.55 / 34.42 | 25.63 / 44.19 | 158/240 | [Samples](rc26-linux-mixed.json) |

The first Windows request in this separate run took **394.81 ms in Atlas and 176.42 ms in VS Code**. The Linux no-match median was 24.65 ms in Atlas and 23.95 ms in VS Code. A lower overall median does not imply a win on every query.

### Finding the late file among 100,000 paths

Each machine checked the entire inventory before and after a rename. We generated two subtrees under a common project directory with 50,000 files apiece, duplicate names, Unicode, a deep file and four ignored files. The warm filter column covers 30 repetitions of `late70` against a ready inventory. The two right columns are single first-look observations. These are Atlas-only results. Open the first table’s sample files for the raw data.

| Desktop | Warm filter | First batch on initial scan | Initial scan and filter |
|---|---:|---:|---:|
| Mac | 0.98 / 1.14 | 7.54 | 36.57 |
| Windows | 17.21 / 22.92 | 1180.43 | 1199.12 |
| Linux | 3.95 / 7.02 | 121.68 | 125.36 |

On Windows, the packaged editor selected the expected row 346.45 ms after submission and Enter opened the correct file in one UI check. On Linux, a separate installed ARM64 package under Xvfb with two Docker CPUs drew the first selectable match in **34.44 / 38.39 ms** on a warm inventory and **83.68 / 110.09 ms** with fresh processes. All 30 fresh runs opened the correct file. Warm Linux also followed an external rename.

The Mac debug view completed lookup and layout in 23.54 / 26.68 ms. Capturing the entire offscreen view as a bitmap brought that to 252.92 / 268.57 ms. These timings exclude physical key and screen latency. A separate optimized Mac content search reported one unsaved match in 0.10 / 0.18 ms and suppressed the saved copy. [UI and content samples](rc26-ui.json) include both Mac runs, including one during compilation. The full cross-platform display and text benchmarks are still open.

## RC 25 filename search

We searched a folder of 20,000 TypeScript files in 100 package directories. Atlas rebuilt its inventory on every query. The first pair shows the single first request in each process. The median and p95 include that pair and 239 more.

| Platform | Atlas median / p95 | VS Code median / p95 | Atlas finished sooner | First pair, Atlas / VS Code | Data |
| --- | ---: | ---: | ---: | ---: | --- |
| [Mac](https://atlas.norynsystem.com/#performance/first-mac) | 9.787 / 11.668 | 20.412 / 23.979 | 240 / 240 | 13.874 / 41.764 | [Raw samples](rc25.json) |
| [Windows](https://atlas.norynsystem.com/#performance/first-windows) | 27.191 / 40.333 | 76.797 / 134.560 | 237 / 240 | 379.605 / 254.663 | [Raw samples](rc25-windows.json) |
| [Linux](https://atlas.norynsystem.com/#performance/first-linux) | 18.472 / 21.667 | 21.579 / 30.087 | 232 / 240 | 81.659 / 150.174 | [Raw samples](rc25-linux.json) |

The first Windows query took longer in Atlas even though its median was lower. On Linux, Atlas had a lower median and a lower p95. Each first pair ran Atlas first. A single pair cannot establish typical first-request latency.

We compared the full matching relative paths against the expected paths on every query. Atlas returned matches in process. VS Code returned URIs through the extension API `workspace.findFiles`. All answers matched, including queries without results. We alternated order across 30 rounds of eight queries, with no warm-ups. Both processes stayed open. Filesystem caches could be warm. The tests exclude app launch, ranking, interface rendering and network access.

The Mac used an Apple M3 Pro with 18 GiB of memory, macOS 27.3.1 and VS Code 1.148.0. Separate GitHub-hosted x64 runners used Windows Server 2025 and Ubuntu 24.04 with VS Code 1.151.1. Earlier releases on this page were measured on the Mac.

The Linux row uses the build that scans entries in batches and reuses lowercase path strings. In an [earlier Linux run](rc25-linux-initial.json), Atlas took 25.121 ms at the median and VS Code took 23.233 ms. The two runs used separate virtual machines, so differences may also reflect runner performance.

The [first Mac run](rc25-first-run.json) had an Atlas median of 10.38 ms. In consecutive runs, [RC 24](rc25-previous.json) took 10.09 ms and [RC 25](rc25.json) took 9.79 ms. Background work varied across runs.

### Reusing a filename index

After the fresh phase, Windows and Linux reused the final Atlas index for another 240 queries. VS Code ran the file API again. The JavaScript control filtered a preloaded list inside the extension host. The JavaScript control had the lowest median on both systems. The raw samples include its one-time listing and preparation costs.

| Platform | Atlas median / p95 | VS Code file API median / p95 | JavaScript cache median / p95 |
| --- | ---: | ---: | ---: |
| [Mac, separate run](rc25-cached.json) | 0.284 / 0.371 | 19.839 / 24.092 | 0.481 / 0.636 |
| Windows | 3.825 / 4.446 | 67.871 / 84.178 | 0.785 / 0.985 |
| Linux | 2.006 / 2.177 | 21.102 / 28.208 | 0.445 / 0.590 |

## First filename search

[RC 24 raw samples](rc24.json) · [Interactive comparison](https://atlas.norynsystem.com/#performance/first-local)

On Mac, RC 24 searched the local 20,000-file folder with parallel readers. Median / p95 was 7.124 / 9.908 ms in Atlas and 17.705 / 21.476 ms in VS Code 1.148.0. Atlas rebuilt its inventory and index on every search. VS Code returned matching URIs via `workspace.findFiles`. Paths matched and Atlas finished sooner in all 240 pairs. The very first pair took 8.475 / 45.074 ms, Atlas first. We alternated order over 30 rounds of eight queries with no warm-up. Both processes were running and filesystem caches could be warm. These figures exclude startup, UI rendering, Quick Open, file contents, SSH and containers.

### Previous release

[RC 23 raw samples](rc23.json) · [Interactive comparison](https://atlas.norynsystem.com/#performance/first-paths)

Atlas rebuilt a local inventory and index, filtered the paths and returned matches in process on every query. VS Code ran a direct `workspace.findFiles` glob and returned URIs across the extension boundary. Median / p95 times were **14.963 / 25.330 ms** for Atlas and **23.416 / 36.400 ms** for VS Code. Atlas finished sooner in 233 of 240 pairs. VS Code had a lower p95 on one query, `logger_1`.

The fixture contained 20,000 lowercase TypeScript files in 100 package directories. We alternated the order across 30 rounds of eight queries with no warm-up. All matching paths agreed. The first pair alone took 20.857 ms for Atlas and 61.859 ms for VS Code, with Atlas first. Both processes were already running and filesystem caches could be warm. The test excludes Quick Open, UI rendering, app startup, SSH and container performance.

## Remote project files

RC 22 matched all expected paths for 240 local queries against 20,000 files. Filtering the existing inventory took 0.039 ms median and 0.150 ms p95 in the Atlas Swift matcher. A custom JavaScript filter on preloaded paths in the VS Code extension host took 0.473 ms and 0.636 ms. The website dial uses this in-memory control. It measures neither Quick Open nor the overall IDE.

The VS Code file-search API took 21.458 ms median and 25.063 ms p95 to return URIs per query. It does additional work. The initial listing was quicker in VS Code in a single observation, 130.87 ms versus 223.94 ms for the Atlas worker plus 8.99 ms for the Swift index. The measurements exclude the network, container startup and rendering. Eight literal queries ran 30 times each after four warm-up rounds with alternating order. [Raw samples](rc22.json).

## Reading shortcut files

RC 20 reads a local JSONC file and returns validated JSON bytes. For comparison, Node.js 26.8.1 reads the same file and calls the [VS Code 1.148.0 JSONC parser](https://github.com/microsoft/vscode/blob/661626d0e72f97806550790a98fb87116c9db825/src/vs/base/common/json.ts). The comparison column excludes converting the result back to bytes. The raw data includes both timings.

| Shortcuts | Atlas median / p95 | VS Code parser in Node.js median / p95 |
| --- | ---: | ---: |
| [1,024](rc20-1024.json) | 0.663 / 0.696 | 0.851 / 0.936 |
| [10,000](rc20-10000.json) | 5.924 / 6.292 | 7.884 / 8.500 |

Each size had 10 warm-up pairs and 40 timed pairs with alternating order and warm disk caches. Both readers returned the expected shortcuts in order in every trial. The median averages samples 20 and 21, and p95 uses sample 38. The test excludes startup, mapping, conflict review, applying changes and rendering. The preview supports up to 1,024 shortcuts at once. The larger case measures file reading and parsing only.

## Jumping to a distant line

The [30 paired log reads](rc20-log.json) opened a 100 MiB file with 127 ASCII characters and an LF per line. Both readers used the same disk layer and optimized Swift build. Each found line 624,003 and read a 32 KiB page. We checked the selected bytes after timing. Four warm-up pairs preceded alternating timed runs. RC 20 took 16.73 / 17.32 ms and RC 19 took 76.21 / 77.15 ms. This measures warm page reads and excludes rendering.

## Git, completion and language tools

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Branch lookup | 33.32 / 61.93 | VS Code Git API | 495.90 / 619.47 |
| Cached branch filter | 0.039 / 0.077 | JavaScript filter | 0.250 / 0.276 |
| TypeScript completion | 0.32 / 0.63 | VS Code TypeScript | 4.55 / 8.16 |
| TypeScript with 107 routes | 1.69 / 1.82 | VS Code TypeScript | 5.08 / 5.64 |
| Python test run | 79.22 / 131.21 | VS Code Tasks API | 373.74 / 384.13 |
| Edit preparation | 0.85 / 0.92 | Atlas RC 16 | 14.52 / 17.48 |

- **RC 19** · [Git samples](rc19.json). We alternated request order in an open repository with 20,001 packed local branches. Each fresh query reads Git. Atlas indexes names. The VS Code Git API also returns commit metadata, and our script filters the names. In the cached test, a linear JavaScript scan of preloaded names serves as the baseline. All 60 ordered answers matched. The timer excludes GitHub network requests, startup and the branch menu.
- **RC 18** · [TypeScript samples](rc18.json). Both providers returned four correct names and insertion edits in each warm request. The first file was 177–178 bytes. The second added 107 route records for a total of 8,222–8,223 bytes. Atlas scans nearby text, while VS Code can resolve project types. Timing ends before later Atlas language server results, drawing or insertion. More complex types may need server analysis.
- **RC 17** · [Task and edit samples](rc17.json). We used Python 3.13.7 with the same working directory, interpreter and three tests, alternating the order. Both tools caught an intentional failure outside timing. The clock ran until exit status arrived. The separate edit test compared two Atlas versions, RC 16 first. It measured line indexing and computing one character change in 1 MiB of ASCII text. It excluded transmission, server analysis and drawing.

## Workspace search

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| First workspace result | 523.53 / 936.00 | VS Code Search API | 938.52 / 2,072.34 |
| Full workspace search | 857.09 / 1,186.24 | VS Code Search API | 938.64 / 2,072.66 |

RC 16 ran 30 different whole-word queries on 100,000 generated two-line Python files with one expected match each. The test checked the file, line and preview. Atlas started a new process with an empty index each time. VS Code stayed open and ran the proposed workspace text search API. First result measures arrival of the first line or callback. The full search includes process exit or API completion.

## Search engines

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Fresh text search | 724.44 / 1,405.61 | VS Code’s ripgrep | 702.34 / 1,134.10 |
| Fresh marker search | 728.48 / 1,767.44 | VS Code’s ripgrep | 712.43 / 1,167.54 |
| Early match | 22.41 / 32.38 | VS Code’s ripgrep | 303.87 / 849.49 |
| Indexed text search | 0.87 / 3.42 | — | — |
| Indexed filename | 2.33 / 4.93 | — | — |
| Indexed early match | 0.68 / 1.51 | — | — |

RC 16 used six readers and 128 files per batch on the same 100,000 files. The first three rows compare fresh processes with a warm macOS filesystem cache. VS Code’s bundled ripgrep 15.0.0 ran directly. We paired identical queries and alternated which process ran first. Both engines had to return the right line. The early match falls in the second directory by name, so traversal order affects the first line.

The final three rows cover a retained Atlas process. Its initial scan and index build took 2,022.25 ms in one observation before warm-up. Video encoding ran during some of the release test. The run began on AC power.

## Earlier search run

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Fresh text search | 504.55 / 801.48 | VS Code’s ripgrep | 627.80 / 712.18 |
| Fresh marker search | 499.16 / 739.11 | VS Code’s ripgrep | 627.36 / 695.39 |
| Early match | 15.91 / 21.40 | VS Code’s ripgrep | 167.36 / 454.30 |
| Indexed text search | 0.53 / 1.17 | — | — |
| Indexed filename | 2.05 / 2.68 | — | — |
| Indexed early match | 0.55 / 0.75 | — | — |

This earlier RC 16 run used battery power before a file watcher fix. The retained process took 1,913.51 ms on its first search. There were no ignore files or edits during either search run. Background activity and power conditions differed, so neither change alone explains the timing differences.

## Earlier index

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Fresh marker | 815.55 / 1,520.36 | VS Code’s ripgrep | 615.22 / 729.86 |
| Indexed search | 0.47 / 1.70 | VS Code’s ripgrep | 625.08 / 721.25 |
| Indexed filename | 1.56 / 6.09 | VS Code Files API | 73.79 / 116.26 |
| Repeated marker | 0.42 / 0.99 | — | — |

RC 15 used the 100,000-file project with six readers and warm filesystem caches. Building the retained index and finding its first marker took 2,387.44 ms once before warm-up. The indexed rows exclude that cost and favor selective searches. The text comparison launches ripgrep for each scan. The filename comparison uses VS Code’s workspace file API with a filename pattern. Measurements exclude results rendering, ranking and preview loading. In a separate fresh marker run, peak resident memory was 32.31 MiB for Atlas and 8.94 MiB for ripgrep, one observation each.

## Three editor panes

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Insert and redraw | 3.81 / 4.35 | Atlas RC 14 | 95.85 / 98.52 |
| Delete and redraw | 3.49 / 3.95 | Atlas RC 14 | 82.78 / 84.11 |
| Insert action | 0.46 / 0.56 | Atlas RC 14 | 92.39 / 95.07 |
| Delete action | 0.43 / 0.55 | Atlas RC 14 | 79.50 / 80.50 |
| Paced insert and redraw | 5.63 / 6.02 | — | — |
| Paced delete and redraw | 5.58 / 5.74 | — | — |
| Paced insert action | 0.82 / 0.89 | — | — |
| Paced delete action | 0.76 / 0.89 | — | — |

The native debug test opened the same 1 MiB ASCII Python file in three views. It inserted a character on line 10 and then removed it. The action timer covers the synchronous edit. The redraw timer includes drawing to an offscreen bitmap. The RC 14 and RC 15 comparison used back-to-back edits. The paced RC 15 run waited 40 ms before each edit.

A separate VS Code extension measured acknowledgement across its extension boundary, with an insert median / p95 of 1.87 / 2.93 ms and a delete median / p95 of 2.09 / 3.02 ms. Those timings include extension communication and omit rendering. They have no equivalent Atlas timer here, so they appear separately.

## Large file preview

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Open a 100 MiB log | 47.08 / 50.11 | — | — |

The RC 15 debug viewer mounted a generated log and rendered its first 32 KiB page to an 800 × 380 offscreen image. The first mount took 289.86 ms. The row above covers the next 30 mounts with a warm filesystem cache.

## Original workbench

These exploratory RC 13 timings predate the search index and editor upgrades. Other work was running on the Mac. They establish the original baseline and do not measure the current release.

| Test | Atlas median / p95 | Comparison | Median / p95 |
| --- | ---: | --- | ---: |
| Small project · RC 13 | 9.76 / 12.35 | VS Code’s ripgrep | 6.74 / 8.67 |
| Large project · RC 13 | 4467.12 / 6494.67 | VS Code’s ripgrep | 640.50 / 705.59 |
| First editable view | 267.78 / 320.19 | — | — |
| Insert in checkout | 10.71 / 15.17 | — | — |
| Switch to Problems | 14.90 / 18.41 | — | — |

Each search launched a new process, looked for one exact case-sensitive match in generated Python files and waited for the result and exit. The filesystem cache was warm. Both tools found the expected match. The editor probe used a 720 × 480 point offscreen panel. It verified changed pixels and the unsaved text after switching tools. Its peak memory including temporary images was 90.12 MiB at the median and 91.33 MiB at p95. It did not measure the full application.
