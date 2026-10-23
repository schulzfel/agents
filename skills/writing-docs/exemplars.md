# Exemplars

Short excerpts from the agent-browser documentation (vercel-labs/agent-browser, `docs/content/docs`, Apache 2.0), chosen to show one device each. Read the device name, then the excerpt, and reproduce the shape with your own facts.

## Summary line that ends in code

From `sessions.mdx`. No heading, no preamble; the colon hands off to the block, and the block carries the alternatives and the output.

> Run multiple isolated browser instances:
>
> ```bash
> # Different sessions
> agent-browser --session agent1 open site-a.com
> agent-browser --session agent2 open site-b.com
>
> # Or via environment variable
> AGENT_BROWSER_SESSION=agent1 agent-browser click "#btn"
>
> # List active sessions
> agent-browser session list
> # Output:
> # Active sessions:
> # -> default
> #    agent1
> ```

## Summary sentence naming the situations

From `recording.mdx`. What it does, then the four situations it is for, in one sentence.

> Use `record` to capture browser automation as a WebM or MP4 video for debugging, CI evidence, product walkthroughs, or repro reports.

## Reference block with aligned comments

From `quick-start.mdx`. The comment column is the documentation.

> ```bash
> agent-browser open example.com
> agent-browser snapshot -i                # Get interactive elements with refs
> agent-browser click @e2                  # Click by ref
> agent-browser fill @e3 "test@example.com" # Fill input by ref
> agent-browser get text @e1               # Get text content
> agent-browser screenshot                 # Save to temp directory
> agent-browser screenshot page.png        # Save to specific path
> agent-browser close
> ```

## Paragraph under a block: what the block does not show

From `recording.mdx`. Behavior, non-effect, and the contrast case, in four sentences.

> `record start` records the current active page as-is. With no URL, nothing is navigated or replaced: the recorder attaches to the tab you already have open, so capture begins on a hydrated page rather than at `load` on a cold navigation. With a URL, the active tab navigates there first and recording starts once the page has loaded. No extra tab or browser context is created.

## Limit with its reason in the same sentence

From `recording.mdx`.

> A path with no extension is rejected before recording starts, since ffmpeg would have nothing to pick a container from. Nothing else in agent-browser needs ffmpeg.

## The "Use X when ... Use Y when ..." pair

From `files.mdx` and `quick-start.mdx`.

> Use `download` when a specific element triggers the download. Use `wait --download` when another action starts the download and you need to wait for completion.

> Use `&&` when you don't need intermediate output. Run commands separately when you need to parse output first (e.g., snapshot to discover refs before interacting).

## Option table after the usage block

From `snapshots.mdx`. The block shows the flags in use; the table defines them.

> ```bash
> agent-browser snapshot -i                 # Interactive elements only (recommended)
> agent-browser snapshot -c                 # Compact (remove empty elements)
> agent-browser snapshot -d 3               # Limit depth to 3 levels
> agent-browser snapshot -s "#main"         # Scope to CSS selector
> ```
>
> | Option | Description |
> |---|---|
> | `-i, --interactive` | Only interactive elements (buttons, links, inputs) |
> | `-c, --compact` | Remove empty structural elements |
> | `-d, --depth` | Limit tree depth |
> | `-s, --selector` | Scope to CSS selector |

## Variable table with defaults

From `providers/kernel.mdx`. Defaults in their own column, `(none)` rather than blank.

> | Variable | Description | Default |
> |---|---|---|
> | `KERNEL_API_KEY` | API key (required) | |
> | `KERNEL_HEADLESS` | Run browser in headless mode | `true` |
> | `KERNEL_STEALTH` | Enable stealth mode to avoid bot detection | `false` |
> | `KERNEL_PROFILE_NAME` | Name of an existing browser profile to load | (none) |

## Feature-versus-status table on a variant page

From `engines/lightpanda.mdx`, followed by the sentence on how unsupported combinations behave.

> | Feature | Status |
> |---|---|
> | Extensions (`--extension`) | Not supported |
> | Persistent profiles (`--profile`) | Not supported |
> | Headed mode (`--headed`) | Not applicable (headless only) |
> | Screenshots | Depends on Lightpanda CDP support |
>
> agent-browser returns a clear error if you combine `--engine lightpanda` with unsupported flags.

## Bold-lead bullets

From `index.mdx` and `sessions.mdx`.

> - **Context-efficient**: Text output uses ~200-400 tokens vs ~3000-5000 for full DOM
> - **Deterministic**: Ref points to exact element from snapshot
> - **Fast**: No DOM re-query needed

> Useful for:
>
> - **Skipping login flows** - Authenticate via headers
> - **Switching users** - Different auth tokens per session
> - **Security** - Headers scoped to origin, not leaked

## Numbered list for a strict order

From `cdp-mode.mdx`.

> Auto-connect discovers Chrome by:
>
> 1. Reading Chrome's `DevToolsActivePort` file from the default user data directory and connecting to its WebSocket endpoint, then HTTP discovery (`/json/version`, `/json/list`) for older Chrome versions
> 2. Falling back to probing common debugging ports (9222, 9229)

## Limitations section

From `recording.mdx`. Plain sentences, each with a reason or a pointer.

> ## Limitations
>
> - Recording adds overhead to automation, and higher frame rates add more.
> - Long recordings can use significant disk space; 60 fps roughly doubles the bitrate of 30 fps.
> - Use `record stop` before closing a session if you need the file flushed.
> - An ffmpeg built without libvpx or libx264 cannot write the matching format; `agent-browser doctor` reports which encoders are present.

## Related tools table

From `debugging.mdx`.

> ## Related tools
>
> | Need | Use |
> |---|---|
> | Performance profile | [Profiler](/profiler) |
> | Saved video artifact | [Video Recording](/recording) |
> | Live browser stream | [Streaming](/streaming) |
> | Install and environment diagnosis | [Doctor](/installation#doctor) |

## Rare admonition, with its reason

From `installation.mdx`. One of six in the whole corpus.

> > **Do not** copy `SKILL.md` from `node_modules` -- it will become stale as new features are added. Always use `npx skills add` or reference the repository version.

## Provider page boilerplate

From `providers/browserbase.mdx`, repeated across every sibling.

> ## Setup
>
> ```bash
> export BROWSERBASE_API_KEY="your-api-key"
> agent-browser -p browserbase open https://example.com
> ```
>
> Or use environment variables for CI/scripts:
>
> ```bash
> export AGENT_BROWSER_PROVIDER=browserbase
> export BROWSERBASE_API_KEY="your-api-key"
> agent-browser open https://example.com
> ```
>
> The `-p` flag takes precedence over `AGENT_BROWSER_PROVIDER`.
>
> When enabled, agent-browser connects to a Browserbase session instead of launching a local browser. All commands work identically.
>
> Get your API key from the [Browserbase Dashboard](https://browserbase.com/overview).

## Changelog bullets

From `changelog.mdx`.

> - Fixed **click and double-click targeting** so hidden, disabled, and off-viewport elements return an error instead of reporting success (#2173)
> - Added **private CA trust for CLI HTTPS requests** so `read`, `install`, `upgrade` and `doctor` work behind TLS inspection. `--ca-cert` now applies to them on every platform, the new `--use-system-ca` uses the operating system trust store, and `SSL_CERT_FILE` is a fallback. Certificate verification always stays on (#2006)

## Dense behavior paragraph

From `sessions.mdx`. Eight sentences, each a separate checkable fact, no transitions. The upper bound of paragraph density in this style; use it only for persistence, security and protocol semantics.

> When `--restore` or another restore key is configured, state is saved when the browser closes (explicit `close`, idle timeout, or daemon shutdown) and also periodically while the browser is open, so a browser window you close by hand still leaves a recent save behind. A session ID by itself only isolates the daemon and does not enable persistence; without a restore key, shutdown discards transient browser state and open tabs. Periodic autosave waits for commands to settle, then saves at most once per `AGENT_BROWSER_AUTOSAVE_INTERVAL_MS` (default 30000; set to `0` to save only on close).
