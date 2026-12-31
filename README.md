# GlanceFlow

[![GlanceFlow status badge](https://img.shields.io/endpoint?url=https%3A%2F%2Fhol.org%2Fapi%2Fregistry%2Fbadges%2Fplugin%3Fslug%3Dantreas-strb%252Fglanceflow%26metric%3Dstatus%26style%3Dflat)](https://hol.org/registry/plugins/antreas-strb%2Fglanceflow)
[![reach](https://raw.githubusercontent.com/karanb192/awesome-claude-code-mods/main/badges/Antreas-Strb--glanceflow--glanceflow-reach.svg)](https://mods.aidojo.si/mods/Antreas-Strb--glanceflow--glanceflow/)
[![validates](https://raw.githubusercontent.com/karanb192/awesome-claude-code-mods/main/badges/Antreas-Strb--glanceflow--glanceflow-validates.svg)](https://mods.aidojo.si/mods/Antreas-Strb--glanceflow--glanceflow/)

**See what Claude is doing, at a glance.** GlanceFlow adds a calm checklist above the prompt in Claude Code, in the terminal and the Desktop app's Code tab.

**See what's happening.** The plan in plain words, the step Claude is on and how far along it is.

![The checklist while Claude works: Working, 0 of 4 steps done, the first step's bar with time left, and Pause](docs/glance-working.png)

**Know when Claude needs you.** When Claude asks you something or waits for your OK, the checklist says **Needs you** and shows what it needs.

![The checklist says Needs you and shows Claude's question: which sample text the test should use](docs/glance-needs-you.png)

**Know when it's really done.** **All done** shows once the whole job has finished, not after each step. It says how long the job took and, for code the job changed, whether it was tested, failed its tests or wasn't tested. It shows what happened; it doesn't check Claude's work for you.

![The checklist says All done with the job's name, tested, and how long it took, with every step checked off](docs/glance-all-done.png)

<sub>Real captures of GlanceFlow 0.34.2 in the Claude Desktop app's Code tab (Details view), for a sample job.</sub>

## Install

You need:

- Claude Code 2.1.288 or later, in the terminal or the Desktop app's Code tab.
- Mods turned on for your account. Run `claude plugin test` in any folder: "served off" means they aren't on yet.

Then run:

```bash
claude plugin marketplace add Antreas-Strb/glanceflow
```

```bash
claude plugin install glanceflow@claude-mods
```

Then open a new chat. The first time, three short welcome cards above the prompt show what the checklist is, what **Needs you** means and where Settings and History are. Press **Next ▶** or **Skip**; `/glanceflow tour` shows them again.

**Update:** `claude plugin marketplace update claude-mods`, then `claude plugin update glanceflow@claude-mods`, then open a new chat.

**Coming from Glance?** GlanceFlow is its new name. Uninstall the old one first (`claude plugin uninstall glance@claude-mods`), then install `glanceflow@claude-mods`. Your settings and history come along on the first chat; the command is now `/glanceflow`.

**Remove:** `claude plugin uninstall glanceflow@claude-mods`.

## For everyone, and for engineers

The button above the prompt cycles **Simple → Details → Off**; in the Desktop app it is the **View** menu at the top right, with Simple, Detailed and Off. The view and on/off are remembered after a restart.

- **Simple**, for people who aren't technical: tool calls, file diffs and command output are hidden. You see only the checklist, plain-English step names and Claude's answers.
- **Details**, for software engineers: the checklist stays, **and the tool calls, diffs and command output stay in view too**. Each step also shows:
  - its bar filling gradually from a time estimate, with running time and time left, e.g. `62% 1m 52s · ~1m left` in the terminal, or `under a minute left` in the Desktop app; finished steps show how long they took
  - each helper's type, model and effort, e.g. `Explore · Haiku 4.5 · low effort`
  - tokens per step, new ones first, then the cheaper ones read back from the prompt cache, e.g. `3k new · 45k cached`; Claude's final answer counts in the job's total only
  - plan usage all the time, e.g. `Plan usage: 5-hour 42% · weekly 18% · chat 34% full` (`Usage:` in the Desktop app)
  - what each job cost, e.g. `$0.42`, where Claude Code keeps a cost (pay-as-you-go API use); the History panel shows it per job and per day
- **Off**: Claude Code as usual. Only the password guard stays on (it has its own switch in ⚙ Settings).

The pictures at the top show Details in the Desktop app.

## What you get

- **Made for the Desktop app:** in the Code tab, GlanceFlow draws its own icons, progress rings and slim bars, and lays its rows out for the app's font, so columns line up. Every header reads the same way: the state in bold, then the job and how far it is (`Working · Build my landing page · 2 of 4 done · about 2m left`). When the band is narrow, a header leaves out whole pieces rather than cut a word, and its bold words get shorter but stay whole (`In the background`, then `Background`). A screen reader reads each thing once: a line under a step starts in empty room, and an icon's label never repeats the words beside it (the current step's icon says `Now`, a warning's says `Notice`). The current step has a blue mark and the only bar; finished steps get a green ringed check; amber always means Claude needs you. The colour sits in the icon, and the words keep the app's text colour, so they read on a light window too. Every control is the app's own button. The **View** menu (Simple, Detailed or Off) sits at the top right; under the checklist the places to go (**Plan**, **History**, **Settings**) sit on the left, and everything that acts sits together on the right: **Where we left off** after a tidy-up, **Tidy up now**, **Fresh chat**, then **Pause**, **Continue**, or **Aim higher** and **Start**, the main one last. Another mod that draws only buttons (Replay, say) has them join that group. The welcome cards and the empty band keep the same layout. **Fresh chat** shows once the job has stopped or finished; while a stopped job's chat is full, **Tidy up now** takes its place. At a usage limit the button reads **Check again**. Settings are rows with a menu each, as on a Mac. The panels have no extra Close buttons, since the app's own × closes them. The terminal keeps its one-cell symbols: where this README writes **▤ Plan**, **≣ History**, **⚙ Settings**, **‖ Pause** or **▶ Continue**, the Desktop app shows the same button by its name alone.
- **Plan first:** before Claude uses a tool, it lays out 2 to 8 plain-English steps. A quick question needs no plan. A `claude -p` run or an Agent SDK session, where nobody sees the checklist, isn't held back waiting for one. Notes other mods ask Claude to jot mid-task go through before a plan too: AI Labs' idea shelf (`shelve_idea`) and assumption tracker (`log_assumption`). So does looking around, which changes nothing: reading files, searching, loading a skill, and memory lookups (mnemo, claude-mem). A background task's notice or another session's message carries on with the current plan instead of starting a new job, and a chat started as a named agent (`claude --agent …`) isn't held for a plan, since its own file sets its tools. Tool calls another plugin makes for itself, such as a pane reading a connector when a chat starts, aren't Claude's work, so they aren't held either.
- **Other mods' checks and panels:** when another plugin's Stop check sends Claude back to work (a test gate, say), **All done** goes away again until the job really ends. When another mod opens a panel for you while one of Claude's steps waits on it (Blast Radius holding a command), the checklist says **Needs you**: `Another mod is waiting for your answer in its panel`. And when something other than GlanceFlow compacts the chat (Claude Code itself, `/compact`, another mod), Claude writes its checkpoint first, so the goal, decisions and next step survive.
- **One goal per job:** for a job (not a quick answer), Claude settles first what it delivers and asks anything only you can answer, all at once, before it starts. The **▤ Plan** shows `Outcome: A contact form that emails the team`, what the job leaves out, and its Done when. Ideas outside the outcome, Claude's own and the suggested next prompts Claude Code or another mod would put in the prompt box, wait under **Saved for later**, word for word, instead of widening the job, and a finished job says `1 idea saved for later, under Plan`. In a Workflow Kit project, Claude uses the Kit's plan as the checklist, so there's one plan, not two.
- **Did jobs stay on plan:** the History's total line for the day says how many jobs grew past their first plan (`1 of 2 grew past their first plan`), and `/glanceflow week` says it for the week. A job counts when it ended with more steps than it was planned with; jobs saved before this version aren't counted.
- **Workflow Kit and agent teams:** when Workflow Kit's Director (`agency-director`) runs, each specialist it hands work to (researcher, coder, critic) shows as a helper indented under the Director, with its role (`↳ ✓ Report README heading · researcher`). A lead can message its teammates (`SendMessage`) before a plan, and while any helper works out of sight the job doesn't flip to Stuck.
- **One plan in the Desktop app:** the Code tab may show Claude's own task list. When it does, that list is the plan: GlanceFlow follows it and doesn't ask Claude for a second one. Claude gives the job's outcome, what it leaves out and its Done when in its first progress report instead, so **▤ Plan** still shows them. In Simple view the band stays compact, since Claude's list already shows the steps: the current step stays, the steps still to come fold into one line (`3 more in Claude's task list`), and the header, **Needs you**, For you, Stuck, test state, helpers and buttons show as usual. Details and **▤ Plan** still list every step, and Claude Code in a terminal keeps the full GlanceFlow checklist.
- **What done looks like:** with its plan, Claude says in one sentence what will be true when the job is done and what will show it, other than Claude saying so: the tests passing, the page loading on a phone, you trying it. **▤ Plan** shows it as `Done when: …`, and the Team report lists it under each finished job.
- **Approve the plan first (optional):** turn it on in ⚙ Settings or with `/glanceflow approve on`, and Claude shows its plan and waits. Press **▶ Start**, or tell Claude what to change and it lays out a new plan.
- **Plan mode:** in Claude Code's plan mode (Shift+Tab), Claude looks around and writes its plan with no checklist of the planning itself. Once you approve the plan in Claude Code, its steps become the checklist and the work starts, with no second approval from GlanceFlow.
- **Aim higher:** while a plan waits for Start, **✦ Aim higher** asks Claude for a deeper version of the job, not a bigger one: what a top professional would do that you didn't ask for, the raw material they would start from, the methods and tools they would use, and what would show the result is right. Claude then lays out a new plan, which waits for Start again. (Adapted from Felix Rieseberg's "How to be more ambitious".)
- **Finish on GitHub (optional):** turn it on in ⚙ Settings or with `/glanceflow ship on`. In a project that pushes to GitHub, a finished job offers **⇡ Ship it**. Press it twice and Claude tidies the changes, commits, opens a pull request, waits for the checks and asks you to approve the exact commit before it squash-merges. If a check fails it stops and shows why. With the Desktop app's auto-archive on, the merged pull request archives the chat, so finished chats don't pile up.
- **Live progress:** each step's meter fills as Claude reports progress. The header shows how far along the job is (the percentage in the terminal; steps done in the Desktop app, where the ring beside it fills) and about how long is left: from the first step once History knows how fast your steps go in this project (a few finished jobs), otherwise after two steps. A step that runs past its usual time says `taking longer` instead of a guess, and the total waits until it can be estimated again. A plan of more than five steps folds its finished steps, and the steps after the next one, into a line each; **▤ Plan** shows them all.
- **What Claude is doing right now:** a quiet line says it in one whole sentence: Claude's own description when it fits, like `Now: Check the page on a phone screen`, otherwise a short phrase like `Reading files (3)` or `Running the tests`. No file names or commands. In the terminal it sits under the current step; in the Desktop app it follows the step's bar.
- **For you, and decided on its own:** when something only you can do or decide comes up (a sign-in, a key, a payment, a choice, a step Claude couldn't run), Claude notes it, and the checklist shows `For you: …` until the next job, so it doesn't get lost in a long reply. Choices Claude made that neither the plan nor you settled are noted too. **▤ Plan** lists both, and the Team report puts the first under "Needs attention" and the second under each job as `Decided: …`.
- **Permission requests in plain words:** when Claude asks to run something, **Needs you** says what it asks in Claude's own words, and anything risky the command does, beside Claude Code's dialog with the raw command: `OK to build and publish the package? It deletes files and publishes a package.` The risks it names: deleting files, rewriting git history, publishing a package, uploading your changes, deploying, installing packages, admin rights and running code from the internet.
- **What each step got done:** when a step is checked off, Claude adds one plain-English line on what it did ("Added a pricing table with three plans"). It shows under the step until Claude moves on, and goes into the History and the Team report.
- **Tested, not just claimed:** a step's green check used to mean only that Claude said it was done. Now, when a step changes code, the checklist watches for the project's tests, build or type check to run, or for Claude running the file it changed (`python3 hello.py`, `./run.sh`). A finished job says `tested`, `not tested` or `tests failed` in its header (`✓ All done · Fix the sign-up form · tested · took 3m`), **▤ Plan** says it beside each step, and the Team report beside each job. An edit after the tests passed makes it `not tested` again. Changes to text files like a README need no test.
- **A standing goal for the project:** `/glanceflow goal keep sign-ups working on every phone` sets the outcome beyond any one task. Claude plans each job toward it and says how the job moves it forward; **▤ Plan** shows it, and the Team report adds a line per goal: how many tasks, how many finished and how many were tested. `/glanceflow goal` says what it is; `/glanceflow goal off` clears it.
- **Which files changed:** **▤ Plan** lists under each step the files Claude added or changed in it (`Added contact.html · changed styles.css and index.html`), helpers' edits included, and ≣ History shows them under each job. Names only; the folder shows where two files share a name.
- **Sounds, if you want them:** `/glanceflow sound on` plays a short chime when Claude needs you, gets stuck, or finishes a job that took over a minute, so you can look away. `/glanceflow sound voice` also says it ("Claude needs you"). Off by default (turn it on in ⚙ Settings). Works on macOS, Windows and Linux; on Linux it uses the sound player the computer has (PipeWire, PulseAudio or ALSA) and, for the words, speech-dispatcher or eSpeak.
- **Desktop notices, if you want them:** `/glanceflow notify on` shows a notice from your computer when Claude needs you, gets stuck, or finishes a job that took over a minute, with the reason in it. You see it even while you work in another app. It goes through Claude Code first, so a [Notification hook](https://code.claude.com/docs/en/hooks) you set up (a phone push, ntfy, Slack) gets it too, as `plugin_notification`, and you hear about it away from your desk; where Claude Code shows no text (the Desktop app, a bare bell), your computer shows it. Off by default (turn it on in ⚙ Settings). Works on macOS, Windows and Linux.
- **In Greek:** `/glanceflow language el` (or **Language** in ⚙ Settings) shows all of GlanceFlow in Greek: the band, the Plan, History, Settings, notices and the Team report. Claude then writes the steps, what each got done and the For you items in Greek too, and a Greek request keeps its own words as the job's title. `/glanceflow language en` goes back to English, the default.
- **In German:** `/glanceflow language de` (or **Language** in ⚙ Settings) shows GlanceFlow in German, and Claude writes the steps, what each got done and the For you items in German too. Times, amounts and the dates in reports follow German habits.
- **Calm mode:** `/glanceflow calm on` stops everything that moves (the sweeping bar, the helper spinners) and shows statuses in bold.
- **Status at a glance:** every status says what is happening and, when Claude needs you, where to answer. A finished job whose last message asks you something (a `?`, or `;` in Greek) shows **Needs you** and chimes, instead of **All done**. When Claude ends on a question, the **Needs you** line shows the question itself, in Claude's own last sentence (`Which colour should the buttons be?`), so you don't have to look through the chat for it. A question Claude asks in its question box shows there too, even when it comes right after a permission request, and the chime and notice come again with it. In the Desktop app, answering the question in Claude's closing box (one of its buttons, or typed) finishes the same job under its own title; a reply to a plain question at the end of a finished job starts a new one. The status line and the desktop notice say the same: one plain line of up to 160 characters, with keys and passwords masked. Claude waiting for its own helpers is never **Needs you**.
- **May be stuck:** if Claude shows nothing new for 3 minutes while it works (no reply, no step starting or ending), the checklist shows **Stuck** with `no news for 3 minutes` and tells you that Esc stops Claude. With sounds or desktop notices on, you hear or see it too. It clears by itself as soon as Claude moves again.
- **Helpers and background work:** subagents and background tasks show under the step that started them. GlanceFlow doesn't say All done while they still run. In **▤ Plan**, **Open** shows a helper's own transcript in the main view, and **Stop** ends one that works in the background, or a background task, while Claude carries on. A helper Claude waits for stops with Esc, with Claude.
- **Version and updates:** ⚙ Settings shows which GlanceFlow you have (`GlanceFlow 0.26.0`). Press **Check for updates** and it fetches the marketplace you installed it from; when a newer version is out, the button becomes **Update to 0.27.0**, which installs it. Open a new chat to use it. A copy that runs from a folder (a checkout, say) updates where it lives, so it gets no button. Nothing is checked until you press.
- **Password guard:** a message that looks like it holds a password, API key, token, card or bank number is not sent. It goes back into the prompt box; send it again within 2 minutes to send it anyway. This guard stays on even when GlanceFlow is off; turn it off in ⚙ Settings or with `/glanceflow guard off` if it gets in your way.
- **Privacy on screen:** emails, phone numbers, keys and card numbers are masked in the conversation and in step names. Claude still reads the original text. Turning the password guard off shows everything in full.
- **Plan limits:** a warning shows at 80% of a plan window (red at 95%) and says when the limit resets (`resets at 18:40`); with desktop notices on, you get a notice too. A "Tidy it up" button ("Tidy up now" in the Desktop app) appears when the chat is half full (pick the point in ⚙ Settings). Tidying up first has Claude save a checkpoint of the work (goal, what is done and left, decisions, the next step); the compaction keeps it, and Claude keeps reading it for the rest of the chat, so nothing important is forgotten. Afterwards the checklist offers **Where we left off**, which shows you that checkpoint in a side panel (also in ⚙ Settings, or `/glanceflow checkpoint`).

## What each status means

| Status | What it means | What to do |
|---|---|---|
| **Working** | Claude is on a step. | Nothing. |
| **Needs you** | Claude asked you something, wants your OK for a step or its plan, or finished a turn with steps left. The line says which. | Answer in the chat, press **Start** for a plan, or reply in the box below. |
| **Stuck** | Claude can't go on right now, or has sent no news for 3 minutes. The step says why. | **Continue** (**Try again**, or **Check again** at a usage limit, in the Desktop app). After 3 quiet minutes, press Esc or give it a little longer. |
| **Paused** | You pressed Pause, or reopened a chat whose job was under way. | **Continue** picks the same job up again. |
| **Stopped** | You pressed Esc. | **Continue** picks the same job up again. |
| **Still working in the background** | Claude answered; its helpers still run. | Nothing. |
| **All done** | The whole job finished. | Look at the result. |

## Pause and Continue

Under the checklist, **‖ Pause** stops Claude while it works, and **▶ Continue** picks the same job up again, with nothing to type. Continue also shows after Esc, when Claude got stuck, or when it is waiting with steps left; in the Desktop app, after Claude got stuck it reads **Try again**, or **Check again** at a usage limit. The header says **‖ Paused** after Pause and **■ Stopped** after Esc. `/glanceflow pause` and `/glanceflow continue` do the same, and so does typing "continue" (or "συνέχισε") after Esc: the same job picks up, plan and all. `/glanceflow continue` sends it for you on Claude Code 2.1.334 and later; 2.1.334 is the earliest version it was checked on. On 2.1.288 and 2.1.296, Claude Code doesn't let a mod send it: GlanceFlow says `Couldn't continue right now. Type: continue`, and typing "continue" picks the same job up. Versions from 2.1.297 to 2.1.333 weren't checked.

The checklist also survives closing Claude Code: resume the chat (`claude --resume`, or reopen it in the Desktop app) and it comes back as you left it. Work that was under way shows as **‖ Paused**, so **▶ Continue** picks it up; a plan waiting for Start still waits. GlanceFlow keeps the last 20 chats this way.

## The whole plan

**▤ Plan** under the checklist (or `/glanceflow plan`) opens the whole plan in a side panel, with what the checklist has no room for: when the job started and about when it will be done, every step however long the plan, with long names shown whole, what each finished step got done and how long it took, about how long each step still to come should take, what Claude is doing now in its own words, and every helper. In Details it adds the command or file Claude is working on, tokens per step, the job's cost and plan usage. It stays live while Claude works, so the checklist above the prompt can stay short.

![The Plan panel in the Desktop app for a finished job: when it started and finished, 4 of 4 steps done, each step's time and the files it added or changed](docs/glanceflow-plan.png)

<sub>A real capture of GlanceFlow 0.34.2 in the Claude Desktop app, for the sample job above.</sub>

## Settings

**⚙ Settings** under the checklist (or `/glanceflow settings`) puts every choice in one panel. Each shows what is picked and a line on what that choice does: the view (Simple, Details or Off), sounds (with ▶ Play it to hear them), desktop notices, other chats (the band says how many other chats on this computer need you, from any project, without their names; pick **With names** or `/glanceflow others names` to see which, and `/glanceflow others off` to hide the line), calm mode, whether to approve the plan first, the password guard, and when to tidy up the chat (never, or at 40, 50, 60 or 75% full), with a **Tidy up now** button. Changes apply right away and stay for your next chats.

![The Settings panel in the Desktop app: a menu for each choice with a line on what it does, from the view and sounds to the password guard and when to tidy up](docs/glanceflow-settings.png)

<sub>A real capture of GlanceFlow 0.34.2 in the Claude Desktop app, with the choices on the computer it was taken on. The password guard is on by default.</sub>

## History for a retro

**≣ History** under the checklist (or `/glanceflow history`) opens a side panel with today's jobs in this project: when each started, how it ended (done, stopped or stuck), steps done, how long it took and its tokens, the files it added or changed, with the day's totals at the bottom.

![The History panel in the Desktop app: today's job with its start time, steps, time and files, the day picker, the day's totals, Day report and All projects this week](docs/glance-history.png)

<sub>A real capture of GlanceFlow 0.34.2 in the Claude Desktop app, for the sample job above.</sub>

In the panel, **◀ Earlier**, the day drop-down, **Later ▶** and **Today** move between days (**Previous day** and **Next day** in the Desktop app) (or type `/glanceflow history yesterday`, `/glanceflow history 2026-10-06`). The history stays on this computer and keeps 30 days.

**Team report** turns the day into a short update in plain words for the team, a manager or a CEO, and copies it to paste into Slack, Teams or an email: what got done (step by step, in Claude's words), what is still open and what is next, what needs a decision, and the time spent. **This week** switches it to the 7 days up to the day picked, for a weekly update or a retro. In the Desktop app the buttons read **Day report** and **Week report**. No tokens, models or file names, and quick questions are left out.

![The day report in the Desktop app: what got done, step by step, and the time spent, with Copy report](docs/glance-team-report.png)

<sub>A real capture of GlanceFlow 0.34.2 in the Claude Desktop app, for the sample job above.</sub>

**Your week** (or `/glanceflow week`; **All projects this week** in the Desktop app) is a short summary just for you, across every project: how many steps Claude checked off in how many tasks, the time at work, your busiest day and the biggest tasks. It covers the 7 days up to the day picked and is copied, ready to keep or share.

```
Your week with Claude · 30 Sept 2026 to 6 Oct 2026

Claude checked off 23 steps in 9 tasks, and finished 7 of them.
Time at work: 4 h 10 min, across 3 projects.
Busiest day: Tuesday, with 4 tasks.

Biggest tasks
• Build the pricing page (6 steps)
• Write the welcome email (4 steps)
• Fix the contact form (3 steps)
```

## Fresh chat (handoff)

**↻ Fresh chat** under the checklist (or `/glanceflow handoff`), shown once the chat has some work in it (in the Desktop app, once the job has stopped or finished; while a stopped job's chat is full, Tidy up now takes its place), moves the work to a fresh chat: when a chat is too long, close to its limits, or whenever you want a clean start. Press it twice (the first press asks to confirm). Claude writes a short handoff note (goal, what is done, what is left, decisions, the next step), the chat is cleared, and the note is sent as the fresh chat's first message. The note is also saved: `/glanceflow handoff note` puts the last one back in the prompt box.

## Ship it (Finish on GitHub)

**⇡ Ship it** shows once a job is done, when **Finish on GitHub** is on and the project pushes to GitHub (or use `/glanceflow ship`). The first press arms it, and a second press within 8 seconds sends Claude the close-out:
1. Check git and `gh` sign-in.
2. Run a quick cleanup review of the branch's changes, using ponytail-review or simplify when they are installed.
3. Make a Conventional Commits commit on a branch, never the base branch.
4. Open a ready pull request with Why, What changed and Verification.
5. Run `gh pr checks --watch`. Passing checks are not permission to merge: Claude shows the pull request link, the checks and the full head SHA, and asks you to reply exactly `Approve merge <SHA>`. Any other reply leaves the pull request open.
6. Only after that exact reply, run `gh pr merge --squash --delete-branch --match-head-commit <SHA>`. If the head changed, Claude asks again. It never merges with `--admin` or `--auto` or gets around branch protection: if the merge is blocked, Claude says why and stops. While Ship it runs, GlanceFlow blocks direct merge commands it can inspect unless they use the exact SHA you approved and run on their own, so a failed merge can't pass for a successful one. A merge run through a wrapper it recognizes, such as `env`, `sudo`, `eval` or `( … )`, is blocked, and so is a `gh api`, `curl` or `wget` call that merges a pull request or branch, turns on auto-merge or adds the pull request to a merge queue. An MCP tool that does any of those, such as the GitHub MCP server's `merge_pull_request`, is blocked too. For Bash, GlanceFlow reads only the literal shell words written in the command it is given: it rebuilds quotes, escapes, `$'…'` and continued lines, and refuses a `gh` alias or extension, a `gh pr` flag placed before its subcommand, and `gh` command words that are not written out. For PowerShell, it rebuilds spellings: it decodes `` `u{…} `` and other escapes and drops backticks and quotes before it looks for a merge, and refuses a `gh` alias or extension. It doesn't run or fully parse the shell, so a merge that a variable, file, script, shell alias, interpreter or another program puts together at runtime, or code that another program feeds in or that is built at runtime, is not guaranteed to be caught, and your repository's branch protection remains the backstop.

The steps follow the finish flow of [Ponytail](https://github.com/DietrichGebert/ponytail), [pstack](https://github.com/backnotprop/pstack) and Cursor's thermo-nuclear code quality review. In the Desktop app, **Settings → Claude Code → Auto-archive sessions when their pull request closes** then archives the chat.

## Commands

| Command | What it does |
|---|---|
| `/glanceflow` | Turns GlanceFlow on or off |
| `/glanceflow on`, `/glanceflow off` | Turns it on or off |
| `/glanceflow details` | Switches between Simple and Details |
| `/glanceflow details on`, `/glanceflow details off` | Picks Details or Simple |
| `/glanceflow history` | Shows today's jobs in this project |
| `/glanceflow history yesterday`, `/glanceflow history 2026-10-06` | Shows another day |
| `/glanceflow week` | Your week across every project, in a few lines, copied to share |
| `/glanceflow tour` | Shows the three welcome cards again |
| `/glanceflow pause`, `/glanceflow continue` | Pauses Claude, or picks the job up again |
| `/glanceflow plan` | Opens the whole plan in a side panel |
| `/glanceflow show` | Opens the checklist in a panel again, for VS Code, which has no band above the prompt |
| `/glanceflow settings` | Opens the settings: view, sounds, desktop notices, other chats, calm mode, plan approval, Finish on GitHub, password guard and when to tidy up |
| `/glanceflow tidy` | Saves a checkpoint, then tidies up the chat |
| `/glanceflow checkpoint` | Shows where we left off: the checkpoint saved before the last tidy-up |
| `/glanceflow tidy at 60`, `/glanceflow tidy off` | When the checklist offers to tidy up |
| `/glanceflow handoff` | Starts a fresh chat from a handoff note |
| `/glanceflow handoff note` | Puts the last handoff note in the prompt box |
| `/glanceflow sound on`, `/glanceflow sound voice`, `/glanceflow sound off` | A chime (and words) when Claude needs you, gets stuck or finishes a long job |
| `/glanceflow notify on`, `/glanceflow notify off` | A notice from your computer when Claude needs you, gets stuck or finishes a long job |
| `/glanceflow calm on`, `/glanceflow calm off` | Nothing moves; statuses in bold |
| `/glanceflow language de`, `/glanceflow language el`, `/glanceflow language en` | GlanceFlow in German, Greek, or English (the default) |
| `/glanceflow others on`, `/glanceflow others names`, `/glanceflow others off` | Whether the band says how many other chats on this computer need you, names them too, or says nothing |
| `/glanceflow guard on`, `/glanceflow guard off` | Turns the password guard on or off |
| `/glanceflow approve on`, `/glanceflow approve off` | Claude waits for ▶ Start before it works, or starts right away |
| `/glanceflow ship on`, `/glanceflow ship off` | Whether a finished job in a GitHub project offers ⇡ Ship it; off also ends a Ship it that is running, at once |
| `/glanceflow ship` | Ships now: cleanup, commit, pull request, merge once you approve |
| `/glanceflow goal <what you want>` | Sets a standing goal for this project; Claude plans each job toward it |
| `/glanceflow goal`, `/glanceflow goal off` | Says what the goal is, or clears it |

A word GlanceFlow doesn't know changes nothing, and GlanceFlow says so. `/glanceflow tidy at` takes a whole number up to 95, such as `60` or `60%`, or `off`; anything else changes nothing.

The button above the prompt cycles Simple, Details and Off; in the Desktop app the View menu at the top right picks Simple, Detailed or Off.

## Limits

- In Greek, voice mode speaks Greek, which needs a Greek voice installed on the computer. Short times read `5λ 20δ` (minutes, seconds). In the detailed view at about 80 columns, a step's time note can get cut.
- In German, voice mode speaks German, which needs a German voice installed on the computer. Short times read `5 min 20 s`. A line with no German yet shows in English.
- In every language, the longer messages GlanceFlow sends for you, **Ship it** and **Aim higher**, are in English.
- The Desktop app draws its own one-line tool summary ("Used 3 tools"); a mod can't hide it.
- In the Desktop app, a chat you haven't opened, such as one Claude starts in the background, isn't held for a plan. With **Approve the plan first** on, Claude can run commands there until its plan is in; then it waits for **Start**.
- The VS Code extension (2.1.299 or later) draws no band above the prompt, so there the checklist opens in a **GlanceFlow** panel: above the prompt box in a narrow chat, beside it in one 800 pixels or wider. Closed, it comes back with `/glanceflow show`. Buttons there have no hotkeys: click them.
- Pattern matching can't catch every secret written in plain words.
- **Update to …** runs Claude Code's own `claude plugin` commands, so `claude` must be on the app's PATH. If it can't run them, the Version row shows the command to run in a terminal.
- `tested` comes from the commands Claude runs: tests run through a script or alias with another name aren't seen, a changed file run from another folder (`cd src && node app.js`) isn't either, and a test tool that reports failures in unusual words may read as passed.
- Background tasks are checked at the end of each of Claude's replies.
- Each new job gets a short English name from Haiku in the background: one small model request per job.

## Questions and ideas

Tell us what you use GlanceFlow for, what's missing and how you found it in [Help shape GlanceFlow](https://github.com/Antreas-Strb/glanceflow/discussions/104). Ask a question, suggest a feature or show how you use it in [Discussions](https://github.com/Antreas-Strb/glanceflow/discussions). For a bug you can reproduce, [open an issue](https://github.com/Antreas-Strb/glanceflow/issues/new/choose).

## Credits

The secret and personal-detail patterns in `glanceflow/hooks/privacy.ts` are adapted from [Nate Herk's Recording Mode](https://github.com/nateherkai/claude-code-mods) (MIT licence). The overall progress and time-left idea comes from his Goal Meter.

## License

MIT. See [LICENSE](LICENSE). Third-party code is listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). What GlanceFlow keeps and sends is in [PRIVACY.md](PRIVACY.md), and the terms of use are in [TERMS.md](TERMS.md).
