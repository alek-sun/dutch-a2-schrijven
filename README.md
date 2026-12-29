<p align="center"><img src="docs/screenshots/hero.png" alt="Schrijven A2: a writing task with an answer on ruled paper, next to its marks and corrections" width="100%"></p>

<h1 align="center">Schrijven A2</h1>

<p align="center"><b>A quiet place to practise the writing part of the Dutch A2 integration exam.</b><br>
Write an answer, get marks and corrections, repeat what went wrong.</p>

<p align="center"><a href="https://alek-sun.github.io/dutch-a2-schrijven/"><b>▶ Try it in your browser</b></a><br>
Tasks, the mock exam, drills and audio work without installation. Marking by Claude needs the <a href="#start">local version</a>.</p>

<p align="center">
  <a href="LICENSE"><img src="docs/badges/license.svg" alt="License: MIT"></a>
  <img src="docs/badges/dependencies.svg" alt="No dependencies">
  <img src="docs/badges/build-step.svg" alt="No build step">
  <img src="docs/badges/interface.svg" alt="Interface languages: English and Russian">
</p>

<p align="center">
  <a href="#start">Start</a> ·
  <a href="#whats-inside">What's inside</a> ·
  <a href="#how-the-marking-works">Marking</a> ·
  <a href="#where-the-tasks-come-from">Sources</a> ·
  <a href="#your-data">Your data</a> ·
  <a href="#development">Development</a>
</p>

The app is made for people who prepare for *inburgering*. The tasks are in Dutch. The interface, translations, word explanations and corrections are in **English or Russian**: switch with RU / EN at the top, your progress stays the same.

## Start

You need Python 3. For automatic marking you also need [Claude Code](https://claude.com/claude-code), installed and signed in.

```sh
git clone https://github.com/alek-sun/dutch-a2-schrijven.git
cd dutch-a2-schrijven
python3 server.py
```

Open <http://localhost:8771>. Press `Ctrl+C` in the terminal to stop.

On a Mac you can start it with a double click instead. Run `./launcher/build.sh` once: it creates **Письмо А2.app** in the project folder. Keep the app there; you can drag it to the Dock. Every click restarts the server and reloads the open tab of the app in Chrome, or opens a new one. macOS asks once to let it control Chrome. To stop the server, run `kill $(lsof -tiTCP:8771 -sTCP:LISTEN)`.

Without Claude Code the marking and new tasks do not work. Everything else does, and every task has a model answer to compare with.

## What's inside

### Your progress at a glance

<table>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png"><img src="docs/screenshots/home-light.png" alt="Home page: the next task, 24 days until the exam with a plan for today, course progress of 24 percent, a calendar of daily activity with a choice of period and a list of tasks with their points"></picture></td>
    <td width="42%" valign="top">
      <b>The next step is always on top:</b> an open draft, a running exam or a new task.<br><br>
      The course has 58 steps: 49 tasks and 9 drill topics. A task counts when every criterion reaches the level highlighted in the DUO model. A drill topic counts with one mistake at most.<br><br>
      <b>Set your exam date</b> to see the days left, which of the four task types still needs work, and a short plan for today. A type is ready when your latest answers to three different tasks all count.<br><br>
      The calendar shows how much you practised each day. Choose the last 7 days, the last 30 days, 3 months, 6 months or a year, and click a day to see the details.
    </td>
  </tr>
</table>

### Tasks you can understand

<table>
  <tr>
    <td width="42%" valign="top">
      <b>49 tasks</b> in the four exam formats: emails, notes, short texts and forms. Every task names its source.<br><br>
      Click any word or underlined phrase to see what it means. A full translation with notes is one click away, and every task has sentence starters.<br><br>
      Need more? <b>Claude writes a new task</b> in the exam format, with a focus on your frequent mistakes, a translation, word explanations and a model answer.
    </td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/task-dark.png"><img src="docs/screenshots/task-light.png" alt="Task page: an email to move an appointment, an open explanation of the phrase Geef een reden, and a link to the DUO practice exam it is modelled on"></picture></td>
  </tr>
</table>

### Marks and corrections in seconds

<table>
  <tr>
    <td width="42%" valign="top">
      <b>Each answer gets points per criterion,</b> a list of all real mistakes with a one-line rule, better ways to say what is already correct, and your own text in correct Dutch. Each correction offers up to three versions.<br><br>
      The verdict says whether the task counts and which criterion is still too low. Then write the same text again without hints and see your points before and now, and which mistakes are gone.
    </td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/feedback-dark.png"><img src="docs/screenshots/feedback-light.png" alt="Feedback: 9 out of 10, points per criterion, a comparison with the earlier answer (6 out of 10), four mistakes and four better ways to say it, each with other versions and an explanation, and the corrected text"></picture></td>
  </tr>
</table>

### A mock exam with a clock

<table>
  <tr>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/exam-dark.png"><img src="docs/screenshots/exam-light.png" alt="Mock exam: the first of four tasks with 28 minutes and 46 seconds left"></picture></td>
    <td width="42%" valign="top">
      <b>Four tasks, 40 minutes, no hints.</b><br><br>
      Move between the tasks as you like. The clock keeps running if you close the page, and your answers are still there when you come back.
    </td>
  </tr>
</table>

### Your mistakes, turned into practice

<table>
  <tr>
    <td width="42%" valign="top">
      Mistakes from all marked answers are grouped by topic: word order, articles, verb forms and so on. The weakest topic is on top.<br><br>
      <b>The full rule</b> for each of the 12 topics, with examples and traps, opens right in the practice. It is also in the list of mistakes, in the drills and in the cheat sheet.
    </td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/errors-dark.png"><img src="docs/screenshots/errors-light.png" alt="Mistakes page: a button to practise mistakes, word order mistakes with corrections, then other topics with counts"></picture></td>
  </tr>
  <tr>
    <td valign="top">
      <b>Practise mistakes</b> gives a round of about 12 sentences: your own mistakes, new sentences by Claude with similar ones, and sentences on other topics. Some have no mistake at all, and nothing tells you which, so you look for the mistake yourself. Correct it right in the sentence or press <b>No mistakes</b>. A hint first shows the place, then the topic, then the rule.<br><br>
      If your version is not in the list of answers, Claude checks it, so another correct sentence is not marked as a mistake. Corrected mistakes turn up again now and then, until you remember them time after time.
    </td>
    <td><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/practice-dark.png"><img src="docs/screenshots/practice-light.png" alt="Practice of mistakes, sentence 4 of 12: the meaning, a sentence to correct, two hints that show the place and the topic, and the buttons Check and No mistakes"></picture></td>
  </tr>
</table>

### Step by step, and your own words

<table>
  <tr>
    <td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/steps-dark.png"><img src="docs/screenshots/steps-light.png" alt="Step 2 of 5: a sentence with a word order mistake, its correction and the rule"></picture></td>
    <td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/words-dark.png"><img src="docs/screenshots/words-light.png" alt="Words page: four words with translations"></picture></td>
  </tr>
  <tr>
    <td valign="top"><b>Hard to start?</b> Write a text one part at a time: the salutation, each point and the closing. Claude checks every part, then the parts are put together.</td>
    <td valign="top"><b>Every word you click</b> in a task goes to your word list, and so does every word you get wrong in a drill. You fill it in, in the sentence where you met it. A word you know turns up again now and then, until you remember it time after time.</td>
  </tr>
</table>

### Short drills and a history

<table>
  <tr>
    <td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/drill-dark.png"><img src="docs/screenshots/drill-light.png" alt="Drill: building a Dutch sentence from word tiles"></picture></td>
    <td width="50%" valign="top"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/history-dark.png"><img src="docs/screenshots/history-light.png" alt="History: past answers with dates and points"></picture></td>
  </tr>
  <tr>
    <td valign="top"><b>9 topics, 108 questions.</b> Build a sentence, fill in a word, fix a mistake. A round takes six random questions of a topic. A wrong answer comes back at the end, and the best result is saved.</td>
    <td valign="top"><b>Every saved answer</b> with its points, and the average of the last five. Download the history as a file to keep a copy or to move it to another device.</td>
  </tr>
</table>

### Fits a narrow screen

<p align="center"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/phone-dark.png"><img src="docs/screenshots/phone-light.png" alt="Three narrow screens with a bottom menu: the home page, a task with an open word explanation and a running mock exam"></picture></p>

On a narrow screen the menu moves to the bottom. The bundled server answers only on the computer it runs on, so a phone cannot open it.

There is also a one-page cheat sheet with phrases and rules. Light and dark themes follow your system, and animations are off if your system asks for reduced motion. The answers in the screenshots are examples.

On the first visit the app follows your browser: Russian if it is among your browser languages, otherwise English. Corrections are saved in both languages; the ones made by an earlier version stay in the language they were written in.

## How the marking works

The criteria and maximum points follow the public DUO marking models for Schrijven A2: task completion, grammar, spelling, vocabulary and coherence. Forms are marked without grammar and coherence.

In the drills an answer from the list is accepted at once, without a button, and the sentence is read aloud. Any other correction goes to Claude, which looks for mistakes first and compares the meaning second: a correct sentence with another meaning counts, with a note about the difference. If Claude is not available, you compare the answers yourself.

The marks of one text are mostly the same every time. Texts on the border between two levels can move by one point. You can measure it: see [Development](#development).

The points are an estimate by a language model. They can be wrong, and they do not predict your exam result.

## Where the tasks come from

Real A2 exams are [kept secret](https://www.inburgeren.nl/examen-doen/regels-voor-het-examen.jsp), so none of them are used here.

- **12 tasks** follow the format of the three public [DUO practice exams](https://www.inburgeren.nl/examen-doen/oefenen.jsp), with new situations and texts. They have a DUO label.
- **5 tasks** take their theme from exercises on training sites.
- **32 tasks** and all drills are made up for this app.
- **Tasks by Claude** appear only when you ask for one. They have a Claude label, stay in your own history and do not count towards the course. They can contain inaccuracies.

Each task page names its source and links to the exact practice exam or site if there is one.

## Your data

- **Answers, points, words, drill results, tasks by Claude and the exam date** are kept in `data/history.json` on your computer, with a copy in the browser. Git ignores the `data` folder.
- **A copy as a file:** *Download history* at the bottom of **My answers** saves all of this. *Upload history* joins the file with what is already there: nothing is lost, and the later progress counts.
- **Drafts** and an unfinished exam stay in your browser.
- **Marking** sends the task and your text to Claude through your own Claude Code account, and uses that account's limits. A new task sends examples of your frequent mistakes, and drills on your mistakes send those sentences and your corrections. Nothing is sent until you press a button or start such a drill.
- **The server** listens on `127.0.0.1` only and refuses requests from other websites.

## Development

Plain HTML, CSS and JavaScript, plus a server that uses only the Python standard library.

| Path | Contents |
|---|---|
| `server.py` | Serves the page, calls Claude Code, stores the history |
| `launcher/` | Source and icon of the Mac app that restarts the server and shows the tab |
| `js/tasks.js` | Tasks, sentence starters and model answers |
| `js/words.js` | Explanations of words and phrases in Russian |
| `js/translations.js` | Russian translations of tasks and model answers |
| `js/drills.js` | Drills by topic |
| `js/notes.js` | Cheat sheet |
| `js/rules.js` | Full rules by topic and ready sentences for the practice of mistakes |
| `js/en-*.js` | The same content and the interface in English |
| `js/lang.js` | Language choice and lookup of interface strings |
| `js/core.js` | State, storage and the prompts for Claude |
| `js/explain.js` | Clickable words, pop-up, matching of phrases |
| `js/voice.js` | Buttons that play the recorded sentences |
| `js/sounds.js` | Short sounds for a good and a bad result |
| `js/clips.js`, `audio/` | Which recording belongs to a sentence, and the recordings |
| `js/practice.js` | Rounds of your own mistakes mixed with other sentences |
| `js/vocab.js` | Your own word list |
| `js/compose.js` | Word tiles and tools for editing a sentence |
| `js/steps.js` | Writing a text step by step |
| `js/transfer.js` | History as a file: download, upload, joining |
| `js/progress.js` | Next step, exam plan, course progress and activity calendar |
| `js/ui.js` | Icons, switches, score ring and source notes |
| `js/app.js` | Pages and navigation |
| `tests/` | Browser tests |

Russian strings in the code are the keys of the English dictionary in `js/en-ui.js`. A new task, word or drill needs a row in both languages.

### Tests

You need Node.js 22 or later and Google Chrome. There is nothing to install.

```sh
node tests/run.mjs              # all suites, about a minute
node tests/run.mjs words steps  # only these
```

Each suite starts its own server with an empty data folder, so your history is not touched. Claude is replaced by fixed answers. Set `CHROME` if Chrome is in an unusual place, and `SHOTS=folder` to save pictures.

`node tests/marks.mjs` shows how steady the marks are: real Claude marks six texts five times each. This uses the limits of your account.

### Settings

Optional settings are environment variables: `SCHRIJVEN_PORT` (default `8771`), `SCHRIJVEN_MODEL` (default `sonnet`) and `SCHRIJVEN_DATA` (default `data`).

## License and disclaimer

[MIT](LICENSE). All texts are original. This is an independent project, not connected to DUO or the official exam.
