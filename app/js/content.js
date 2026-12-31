// Every word the app teaches. Change a card here and the app changes. No screen code in this file.
// Nothing personal belongs here, because this repository is public. Your own answers, ideas and
// prompts live in personal.json in your private repository.

export const CHECKED = '31 December 2026';

/* ---------- the six tools and the abilities ---------- */
// [id, name, filled shape, inner lines]
export const TOOLS = [
  ['write', 'Write', '<rect x="36" y="8" width="28" height="16" rx="5"/><path d="M36 24H64V92L50 122L36 92Z"/>', '<path d="M36 24H64M36 92H64M50 30V86M45 111L50 122L55 111Z"/>'],
  ['build', 'Build', '<path d="M12 16H62C80 16 91 28 92 46C82 37 72 37 62 42H12Z"/><path d="M34 42H52L54 116Q43 126 32 116Z"/>', '<path d="M24 16V42M33 78H53"/>'],
  ['find', 'Find out', '<circle cx="50" cy="42" r="33"/><path d="M42 74H58V116Q50 125 42 116Z"/>', '<circle cx="50" cy="42" r="22"/><path d="M38 38Q41 29 50 28"/>'],
  ['learn', 'Learn', '<path d="M14 18Q33 8 50 20Q67 8 86 18V108Q67 98 50 112Q33 98 14 108Z"/>', '<path d="M50 20V112M24 36Q33 32 41 37M24 52Q33 48 41 53M24 68Q33 64 41 69M59 37Q67 32 76 36M59 53Q67 48 76 52"/>'],
  ['connect', 'Connect', '<path d="M30 8H40V36H30ZM60 8H70V36H60Z"/><path d="M18 36H82V58Q82 82 58 85V122H42V85Q18 82 18 58Z"/>', '<path d="M18 48H82M42 98H58M42 109H58"/>'],
  ['repeat', 'Repeat', '<path d="M20 34Q12 12 36 12ZM80 34Q88 12 64 12Z"/><circle cx="50" cy="62" r="38"/><path d="M26 92L18 116H30L38 98ZM74 92L82 116H70L62 98Z"/>', '<circle cx="50" cy="62" r="28"/><path d="M50 43V62L63 70"/>'],
];

// [tool, id, title, what it is, everyday comparison, prompt]
export const ABILITIES = [
  ['write', 'doc', 'Make a document', 'A page you can edit, download as Word or PDF, and share.', 'Like a typist who also asks good questions.', 'Make me a doc called “Semester game plan”. First ask me for my classes and due dates. Then lay out what matters most in the first five weeks.'],
  ['write', 'slides', 'Make a slide deck', 'Real slides you can present, edit, or download for PowerPoint.', 'Like getting the stage set before you walk on.', 'Make a 6-slide deck that explains HTML forms to someone who has never coded. One idea per slide, with short notes for what I should say.'],
  ['write', 'design', 'Design a screen or poster', 'Several looks side by side on a canvas, so you can point at the one you like.', 'Like trying on three shirts instead of describing one.', 'Design three different looks for a small restaurant’s home page. Put them side by side and tell me what each one is good at.'],
  ['write', 'edit', 'Sharpen your own writing', 'Claude points at weak spots and you fix them, so it still sounds like you.', 'Like a spotter at the gym. You still lift the weight.', 'Here’s my draft: [paste it]. Don’t rewrite it. Show me the 3 weakest sentences, say why, and let me fix them one at a time.'],
  ['write', 'board', 'Think on a whiteboard', 'Sticky notes, boxes and arrows you can drag around. In beta on paid plans.', 'Like clearing the kitchen table to see everything at once.', 'Put my project on a Whiteboard: the goal in the middle, what’s blocking me on the left, and next steps on the right. Ask me 5 questions first so it’s about my real project.'],
  ['build', 'tool', 'Build a small tool', 'A working page you can tap and use.', 'Like asking a friend who codes for a favor.', 'Build me an interactive page: a 50-minute study timer with a box for what I’ll finish, and a list of my past blocks. Make it work well on a phone.'],
  ['build', 'widget', 'Put something on your Home Screen', 'A small widget made just for you. In beta on Pro, Max and Ultra.', 'Like a sticky note that stays on your phone.', 'Make me a Home Screen widget that shows my 3 most important things for today.'],
  ['build', 'sheet', 'Make a spreadsheet that does the math', 'Rows, columns and formulas, ready to fill in.', 'Like graph paper that adds itself up.', 'Make a sheet to track my assignments: class, task, due date, hours needed and status. Add a column that tells me how many days are left.'],
  ['build', 'code', 'Work on real code', 'In the Code tab, Claude reads your GitHub project, explains it and helps you change it.', 'Like a senior coworker sitting next to you.', 'Read my web project on GitHub. Explain what each file does like I’m new to this. Then suggest one small improvement and let me try it first.'],
  ['find', 'web', 'Search the web', 'Fresh facts with links, for questions where the answer changes.', 'Like sending someone to the library for one book.', 'Search the web for remote software engineering internships that accept college students early in their degree. Give me 5 with links, deadlines, and what each one asks for.'],
  ['find', 'research', 'Go deep with Research', 'Claude reads many sources and writes a report with links. It takes minutes, so save it for big questions.', 'Like sending someone to the library for the whole afternoon.', 'Compare fully online software engineering bachelor’s programs. Look at accreditation, total cost, real project work, and live class times in my time zone. Say clearly what you couldn’t confirm.'],
  ['find', 'papers', 'Search real studies', 'With PubMed or Consensus connected, Claude looks through published research instead of web pages.', 'Like asking the scientist instead of the neighbor.', 'Find 3 published studies on whether quizzing yourself beats rereading. Explain each one in two plain sentences, link it, and tell me its biggest weakness.'],
  ['find', 'photo', 'Read a photo or file', 'Handwriting, screenshots, PDFs, error messages. Take a picture and ask.', 'Like having a second pair of eyes.', 'Here’s a photo of my handwritten notes. Type them up exactly as written, and mark any word you can’t read instead of guessing.'],
  ['find', 'data', 'Find the story in your numbers', 'Give it a spreadsheet and get charts and the surprises in it.', 'Like holding a map instead of a pile of street names.', 'Here’s my workout log. Tell me what’s really changing over time and what isn’t, then build a dashboard. Point out anything that surprises you.'],
  ['learn', 'tutor', 'Get a strict tutor', 'It asks, you answer, and it won’t hand over the solution.', 'Like a coach who makes you run the drill again.', 'Be my strict coding tutor. Topic: JavaScript loops. Show me one small example, change one value, and make me predict the result before you tell me. Never give me the whole answer.'],
  ['learn', 'quiz', 'Take a quiz that’s hard enough', 'Practice questions from your own notes or chapter.', 'Like a practice game before the real one.', 'Quiz me on this chapter: [attach it]. One question at a time, about real situations. Make the wrong answers believable, and explain each one after I choose.'],
  ['learn', 'show', 'See how something works', 'A drawing you can step through, not just a paragraph.', 'Like opening the back of a clock.', 'Show me how a web page gets from a server to my phone. Draw it and let me go through it one step at a time.'],
  ['learn', 'voice', 'Talk it out loud', 'Voice mode turns a walk or a commute into practice.', 'Like explaining it to a friend in the passenger seat.', 'I’m going to explain how CSS decides which rule wins, out loud. Stop me whenever I’m vague or wrong, and ask me a follow-up question.'],
  ['learn', 'interview', 'Let it interview you', 'When you don’t know what to ask, Claude asks you.', 'Like a doctor asking where it hurts.', 'I’m stuck and I don’t know what I need. Ask me one question at a time, six at most, then tell me what you think the real problem is and the smallest next step.'],
  ['connect', 'mail', 'Clear your email', 'With Gmail connected, Claude finds what needs you. It can draft replies for you to check.', 'Like someone sorting the mail before you sit down.', 'Look through my Gmail from the last 7 days. List only the emails that need me to do something, with the date it’s due. Don’t send anything.'],
  ['connect', 'cal', 'Set reminders and events', 'In the phone app, Claude can add them to your phone for you.', 'Like telling someone “don’t let me forget”.', 'Add a reminder every Sunday at 5pm to update my assignment tracker.'],
  ['connect', 'music', 'Get the right playlist', 'With Spotify connected, describe the mood and the length.', 'Like a DJ who knows you’re studying.', 'Make me a Spotify playlist for a 50-minute study block. No lyrics, steady energy, nothing sleepy.'],
  ['connect', 'site', 'Check your website', 'With Kilotest connected, Claude can test a page for things that shut people out, like images with no description.', 'Like a friend checking your shirt before the photo.', 'Use Kilotest to check this page for accessibility problems: [your link]. Explain the top 3 in plain words, then let me try fixing them.'],
  ['connect', 'print', 'Design something you can hold', 'With VistaPrint connected, Claude helps design cards, flyers and posters. You decide whether to order.', 'Like sitting next to the person at the print shop.', 'Help me design a simple business card for a student web developer with VistaPrint. Show me the price before anything goes in a cart, and don’t order anything.'],
  ['repeat', 'project', 'Give a big goal its own room', 'A project keeps its files and instructions together, so you stop explaining yourself.', 'Like a desk that stays set up.', 'I’m setting up a project for my next class. Ask me what you’d need to know to help me all semester, then write the project instructions for me to paste in.'],
  ['repeat', 'memory', 'Fix what Claude remembers', 'Claude carries facts about you between chats. You can read them and correct them.', 'Like checking your own name tag.', 'What do you remember about me? List it, so I can correct anything that’s wrong or old.'],
  ['repeat', 'skill', 'Teach it your way once', 'A skill saves a set of steps, so Claude does the job the same way every time.', 'Like writing down the family recipe.', 'You just did this the way I like it. Turn those steps into a skill, so you do it the same way next time.'],
  ['repeat', 'sched', 'Have it run on a schedule', 'Claude does a job at a set time, even when you aren’t in the chat.', 'Like a coffee maker with a timer.', 'Every Sunday at 5pm, look at my email and calendar and write me a one-page plan for the week: 3 must-dos, and what I can drop if the week gets busy.'],
];

/* ---------- the Lab: projects ---------- */
export const PLACES = [['phone', 'On my phone'], ['laptop', 'At the laptop'], ['buy', 'Needs buying']];

export const LAB = [
  { id: 'paper', name: 'Draw a game, then play it', pay: 'Photograph a level you drew on paper and play it with your thumb.', place: 'phone', time: '20 min', cost: '$0',
    first: ['Draw a maze on one sheet. Squares are walls, a circle is you, a star is the goal.', 'Take a photo from straight above, in good light.', 'Send the photo to Claude with the prompt below.'],
    prompt: 'Here’s a photo of a game level I drew. Squares are walls, the circle is me, the star is the goal. Make it an interactive page I can play with my thumb on my iPhone. Then show me three numbers in the code I can change, and make me predict each result before I see it.',
    need: ['Paper and a dark pen'],
    traps: [['The walls land in the wrong place', 'Draw on grid paper, or tell Claude how many squares wide and tall the level is.'], ['The first version does too much', 'Ask for walking and winning only. Add one thing at a time.']],
    done: 'You reach the star, then change one number and guess right.', how: 'Claude reads the photo as a grid, like graph paper, and turns every square into “wall” or “floor”. Most 2D games store their levels that way.', links: [] },
  { id: 'share', name: 'Make a page someone else uses', pay: 'Build one small page for a real person and watch them use it.', place: 'phone', time: '45 min', cost: '$0',
    first: ['Pick one person and one question they keep asking you.', 'Send the prompt below.', 'Watch them use it without helping. Write down where they stop.'],
    prompt: 'I want to make one small page for someone I know. Ask me who it’s for, what they keep asking, and when they’d open it. Build only what answers that. Then tell me which facts I should check with them before I share it.',
    need: ['One person who will say yes'],
    traps: [['You’re about to share private details', 'A new artifact is only for you until you share it. Read the whole page as a stranger first.'], ['You can’t find how to share it', 'Sharing settings have to be changed on the web or in the desktop app, not on the phone.'], ['They get lost', 'Good. That’s the lesson. Fix the one spot where they stopped.']],
    done: 'They get their answer without asking you anything.', how: 'This is what software teams call user testing. Five minutes of watching beats an hour of guessing.', links: [['How artifacts work', 'https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them']] },
  { id: 'fixapp', name: 'Improve this app from your phone', pay: 'Change the app you’re holding, the way a real developer would.', place: 'phone', time: '30 min', cost: 'Paid plan',
    first: ['In the Claude app, open the Code tab and choose this app’s repository.', 'Pick the Plan setting, so Claude has to show you a plan first.', 'Send the prompt below. Read the plan before you say yes.'],
    prompt: 'Read this repository. I want to change one sentence on one Lab card in app/js/content.js. Plan it first and don’t write yet. Tell me which file changes, what could break, and how the tests will catch it. After I approve, make the change on a new branch, run “npm test” and “npm run stamp”, and explain the difference line by line.',
    need: ['Pro, Max, Ultra or Team plan', 'GitHub connected to Claude', 'This app’s code in your own GitHub'],
    traps: [['Claude wants to change ten files', 'Say “smallest change only” and approve nothing until it’s one file.'], ['You can’t explain the change', 'Don’t merge it yet. Ask Claude to quiz you on it.'], ['The app looks the same afterwards', 'Ask Claude if “npm run stamp” was run. That’s how phones notice a new version. Then open the app and tap Update.']],
    done: 'Your sentence shows up in the app on your Home Screen.', how: 'Claude works on a copy called a branch, like editing a photocopy. Merging is when you decide the photocopy becomes the original.', links: [['Claude Code from your phone', 'https://code.claude.com/docs/en/web-quickstart']] },
  { id: 'robot', name: 'Build a rain robot', pay: 'A free helper on GitHub writes down the rain every day, even when your computer is off.', place: 'phone', time: '1 hour', cost: '$0',
    warn: 'This is for learning and record keeping. For storm warnings, use your official weather service, never your own robot.',
    first: ['Make a new repository for it on GitHub.', 'Open it in Claude’s Code tab.', 'Send the prompt below.'],
    prompt: 'In this repository, build a GitHub Action that runs once a day, gets yesterday’s rainfall for the airport nearest me from a free weather source that needs no key, and adds one line to rain.csv. Check first that the source really covers my area and tell me how you know. Never put my home location in the code. Explain every line of the workflow file, and show me how to run it by hand.',
    need: ['A GitHub account'],
    traps: [['It runs late or skips a day', 'GitHub’s free timer isn’t exact. Have it fill in missed days on the next run.'], ['It stopped without telling you', 'Open the repository’s Actions tab and read the one with the red X. Give the message to Claude.'], ['Your street ends up online', 'Use the airport’s location, not yours.']],
    done: 'rain.csv has three days in it that you didn’t type.', how: 'A GitHub Action is a borrowed computer that wakes up, follows your list, and goes away. Companies use the same thing to test their software.', links: [['GitHub’s timers', 'https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule']] },
  { id: 'server', name: 'Build your first MCP server', pay: 'Write a tool, and Claude will use it when you ask about your due dates.', place: 'laptop', time: '2 sessions', cost: '$0',
    warn: 'The setup downloads tools and runs them on your laptop. Copy commands only from the official guide linked below.',
    first: ['Tap MCP at the top of the Lab and read it. It takes three minutes.', 'On the laptop, open the official guide linked below and choose Python.', 'Send the prompt below and go one step at a time.'],
    prompt: 'I’m a beginner on Windows. Walk me through the official “Build an MCP server” guide in Python, one step at a time: https://modelcontextprotocol.io/docs/develop/build-server. Open the guide first so you use today’s commands, not old ones. After each step, wait for me to paste what I see. When the weather example works, help me change it into a tool that reads due dates from a file called deadlines.json. Explain each new word the first time you use it.',
    need: ['Windows laptop with the Claude desktop app', 'Python 3.10 or newer, and a free tool called uv. The guide shows how to get both'],
    traps: [['Claude doesn’t show your tool', 'Closing the window isn’t enough. Quit Claude from the small icon near the clock, then open it again.'], ['It breaks as soon as you add print()', 'Never use print() in this kind of server. Claude and your tool talk through that same channel, so extra words garble it.'], ['It can’t find uv or your folder', 'Use the full path, and write every backslash twice, like C:\\\\Users\\\\you.'], ['A tutorial’s settings file isn’t there', 'Open it from the Claude desktop app’s own settings with “Edit config”. Its location has changed before.']],
    done: 'You ask “What’s due this week?” and Claude answers from your file.', how: 'You write a normal function, then add a label that says what it does. Claude reads the label, decides when to use it, and asks you before it runs.', links: [['The official guide', 'https://modelcontextprotocol.io/docs/develop/build-server'], ['Finished example code', 'https://github.com/modelcontextprotocol/quickstart-resources']] },
  { id: 'borrow', name: 'Borrow a server first', pay: 'Give Claude one practice folder on your laptop and see what an add-on feels like.', place: 'laptop', time: '30 min', cost: '$0',
    warn: 'Give it one empty practice folder. Never your whole drive.',
    first: ['Make an empty folder called ClaudeSandbox and put three junk text files in it.', 'Install Node.js if you don’t have it. It’s a free program that runs JavaScript outside a web page.', 'Send the prompt below in the Claude desktop app.'],
    prompt: 'Help me add the official Filesystem MCP server to the Claude desktop app on Windows, limited to one folder called ClaudeSandbox. Check the README at github.com/modelcontextprotocol/servers first, including its note for Windows. Then have me ask you to sort the files, and show me exactly which permission you asked for and why.',
    need: ['Windows laptop with the Claude desktop app', 'Node.js, which is free'],
    traps: [['It won’t start on Windows', 'The official notes say to start it through cmd with /c in front of npx. Ask Claude to check that line.'], ['An old tutorial names a different package', 'Many older servers were retired. If the page says “archived”, don’t install it.'], ['Claude asks to do something you didn’t request', 'Say no. A web page or file can hide instructions, so your “no” is the lock on the door.']],
    done: 'Claude moves a junk file and you can say who gave it permission.', how: 'Try these next: Playwright lets Claude click through a website you built, like a visitor. GitHub’s own server reads your repositories, but on the desktop app its setup is harder, so save it for later.', links: [['Official servers', 'https://github.com/modelcontextprotocol/servers'], ['Playwright', 'https://github.com/microsoft/playwright-mcp'], ['GitHub’s server', 'https://github.com/github/github-mcp-server']] },
  { id: 'tv', name: 'Write your own TV remote', pay: 'Press a key on your laptop and watch the Roku TV’s volume move.', place: 'laptop', time: '1 hour', cost: '$0',
    first: ['On the TV, find its address: Settings, Network, About.', 'Then go to Settings, System, Advanced system settings, Control by mobile apps, and choose Enabled.', 'Send the prompt below. The laptop must be on the same Wi-Fi.'],
    prompt: 'Help me write a tiny Node.js script that controls my own Roku TV on my home Wi-Fi using Roku’s External Control Protocol on port 8060. Start with VolumeUp and VolumeDown only. Explain each line, and make me predict what happens before I run it. If the TV refuses, help me check the “Control by mobile apps” setting.',
    need: ['A Roku TV and a laptop on the same Wi-Fi', 'Node.js, a free program that runs JavaScript outside a web page'],
    traps: [['The TV ignores you or answers 403', 'The setting is still on Limited. Choose Enabled, not Permissive. Permissive lets devices outside your home try.'], ['It worked yesterday and not today', 'The TV’s address changes sometimes. Look it up again.'], ['You want it as a phone app', 'Roku’s rules don’t allow these commands from other companies’ apps, so keep this a private exercise. For everyday use, get Roku’s own app.']],
    done: 'The volume bar moves because you ran your own code. Then set the TV back to the way it was.', how: 'Your TV is quietly running a tiny web server. Your script sends it a request, just like your browser asks for a page.', links: [['Roku’s guide', 'https://developer.roku.com/dev/docs/external-control-api']] },
  { id: 'minecraft', name: 'Mod Minecraft with JavaScript', pay: 'Bedrock add-ons use the same language as web pages.', place: 'laptop', time: '2 sessions', cost: 'You own the game',
    warn: 'Make a brand-new world for testing. Never test in a world you care about.',
    first: ['Check which one you have. “Minecraft for Windows” is Bedrock. “Java Edition” is different.', 'Finish Microsoft’s two starter lessons linked below.', 'Send the prompt below.'],
    prompt: 'I want to make my first Minecraft Bedrock add-on on Windows with JavaScript. Ask me which game version I have first, and check that every version number you give me matches it. Make a behavior pack that sends one message in chat when I break a block. Explain each file, make me predict what each line does, and tell me how to test it in a new world.',
    need: ['Minecraft Bedrock on Windows 10 or 11', 'VS Code, which is free'],
    traps: [['The pack doesn’t show up', 'Version numbers in old tutorials are the usual reason. Match them to your game.'], ['You only have Java Edition', 'Start with a data pack instead. It’s text files, no programming. Bigger Java mods (Fabric) come later.'], ['A download site wants an .exe', 'Close it. Make your own files, or use well-known sites, and never share the game’s own files.']],
    done: 'You break a block and your message appears.', how: 'The game shouts “a block was broken!” and your code is listening for it. Buttons on a web page work the same way.', links: [['Microsoft’s scripting guide', 'https://learn.microsoft.com/en-us/minecraft/creator/documents/scriptingintroduction'], ['Sample packs', 'https://github.com/microsoft/minecraft-samples']] },
  { id: 'roblox', name: 'Build in Roblox with Claude', pay: 'Claude can see your game, add to it, press Play and read the errors.', place: 'laptop', time: '1 hour', cost: '$0',
    warn: 'Claude can change any game you’re able to open in Studio, not just the one on screen. Name the practice place in every prompt, and keep a copy of anything you care about.',
    first: ['In Roblox Studio, open a new practice place.', 'Open Assistant, tap the three dots, choose Manage MCP Servers, and turn on “Enable Studio as MCP server”.', 'Turn on Claude Desktop in the same window, restart Claude, and wait for the green light.'],
    prompt: 'Using the Roblox Studio connection, work only in my practice place named “Practice”. Build a tiny obstacle course with five platforms and one checkpoint. Playtest it, read the output, and fix any errors. Then explain each script to me. I know a little JavaScript, but I’ve never used Luau, Roblox’s own language.',
    need: ['Roblox Studio, which is free', 'Windows laptop with the Claude desktop app'],
    traps: [['There’s no green light', 'Close and reopen both programs.'], ['Friends can’t see your changes', 'Saving isn’t publishing. Publish when you’re ready.'], ['Someone offers scripts for other people’s games', 'Say no. Cheating in games you don’t own can get your account banned.']],
    done: 'You fall off, and the checkpoint brings you back.', how: 'Roblox built the connection itself, so this is an official MCP server you can learn from by using it.', links: [['Roblox’s guide', 'https://create.roblox.com/docs/studio/mcp']] },
  { id: 'gameboy', name: 'Make your own Game Boy game', pay: 'Design a real old-school game without downloading anyone else’s.', place: 'laptop', time: '2 sessions', cost: '$0',
    first: ['Download GB Studio from the official page linked below.', 'Open the sample project and press Play.', 'Ask Claude for a tiny story with the prompt below.'],
    prompt: 'I’m making a tiny game in GB Studio. Help me plan one room, one character and one secret that a friend could finish in two minutes. Give me the dialogue, a list of the scenes, and the pixel sizes I have to draw. Check GB Studio’s documentation for its limits before you answer.',
    need: ['Windows laptop'],
    traps: [['Your picture is refused', 'Old consoles allow very few colors and exact sizes. Ask Claude to check the size and the palette.'], ['The game keeps growing', 'One room. Finish it. Then make room two.'], ['A site offers free copies of famous games', 'Skip them. Making your own is legal, and more fun to show.']],
    done: 'A friend finishes it without your help.', how: 'You drag blocks instead of typing code, but the thinking is the same: when this happens, do that.', links: [['GB Studio', 'https://www.gbstudio.dev/'], ['Its source code', 'https://github.com/chrismaltby/gb-studio']] },
  { id: 'terminal', name: 'Terminal treasure hunt', pay: 'Learn Linux commands by finding clues Claude hid in folders.', place: 'laptop', time: '45 min', cost: '$0',
    first: ['Open Microsoft’s “Install WSL” page, linked below. It adds a free Linux window to Windows.', 'Restart the laptop when it asks.', 'Send the prompt below.'],
    prompt: 'Make me a treasure hunt for the Linux terminal. Give me one safe script that creates a folder called “hunt” with clues hidden inside it, and explain what the script does before I run it. I should need cd, ls, cat, grep and find. Don’t tell me the answers. If I get stuck, give me one small hint at a time.',
    need: ['Windows 10 or 11, with room for a small download'],
    traps: [['It says virtualization is off', 'Virtualization lets one computer run inside another. It’s a setting in the laptop’s startup menu. Ask Claude for the steps for your exact model.'], ['A command starts with rm or sudo', 'Stop and ask what it does first. Those can delete or change things for good.'], ['It’s for a class', 'Check the class’s rule on AI help before you use Claude for graded work.']],
    done: 'You find the last clue without looking anything up.', how: 'You remember a command better when you needed it than when you read it.', links: [['Install WSL', 'https://learn.microsoft.com/en-us/windows/wsl/install']] },
  { id: 'part', name: 'Design a real part', pay: 'Describe something that broke or is missing, and get a 3D file you can print.', place: 'buy', time: '1 hour', cost: 'Paid plan, printing extra',
    warn: 'Claude’s strength test is only an estimate. Don’t use a printed part for anything that could hurt someone if it breaks.',
    first: ['Pick something small: a cable clip, a phone stand, a knob.', 'Measure it in millimeters, twice.', 'Send the prompt below with a photo.'],
    prompt: 'Use 3D Builds to design this: [what it is]. Here are my measurements in millimeters: [length, width, height]. Ask me what it has to hold or fit before you start. Tell me which measurement matters most, and design a small test piece I can print first to check the fit.',
    need: ['Pro, Max or Ultra plan. 3D Builds is in beta', 'iOS 26.2 or newer, or a computer, which works better', 'A ruler. A cheap caliper is better', 'A printer, a school lab, or a printing service. Get the price and shipping before you order'],
    traps: [['It doesn’t fit', 'Print the small test piece first. Plastic comes out slightly bigger or smaller than the drawing.'], ['It uses a lot of your Claude limit', 'Write down every measurement before you start, so there are fewer do-overs.'], ['Shipping costs more than the part', 'Ask for the total to your address first. Try a school or library printer.']],
    done: 'You have a file and a real quote, even if you never print it.', how: 'Measuring is the real skill here. The computer can only be as right as your ruler.', links: [['3D Builds', 'https://support.claude.com/en/articles/19151300-get-started-with-claude-3d-builds']] },
  { id: 'ac', name: 'Make a plain air conditioner smart', pay: 'Turn on an ordinary AC from your phone, without touching its wiring.', place: 'buy', time: '1 hour', cost: 'About $26',
    warn: 'Never open the AC, and never plug an AC or a heater into a smart plug. They pull too much power and can start a fire. This project only copies the remote.',
    first: ['Check that your AC has a remote you point at it.', 'Check that your Wi-Fi has a 2.4 GHz network.', 'Before you buy anything, send the prompt below.'],
    prompt: 'I want to control my air conditioner from my iPhone with an infrared hub like the BroadLink RM4 mini. My AC is a [brand and model]. Before I spend anything, check whether that hub is known to work with it, whether it ships to my address, and what else I’d need. Then give me the setup steps, and tell me what it can’t do.',
    need: ['BroadLink RM4 mini, about $22 to $26 in December 2026, plus shipping', 'A 5-volt USB phone charger, because it doesn’t come with one', 'A 2.4 GHz Wi-Fi network'],
    traps: [['Setup keeps failing', 'Your phone is probably on the 5 GHz network. Join the 2.4 GHz one just for setup.'], ['The app says On but the room is hot', 'The hub talks but can’t listen. It never knows if the AC obeyed, so don’t rely on it while you’re away.'], ['Nothing happens', 'The hub needs a clear view of the AC, like the remote does.']],
    done: 'You say a phrase to Siri and the AC beeps.', how: 'A remote sends invisible blinks of light. The hub learns the blinks and repeats them. Home Assistant, a free home system Claude can connect to, is a good later step, but it needs a computer that stays on and careful internet security.', links: [['Home Assistant and Claude, for later', 'https://www.home-assistant.io/integrations/mcp_server/']] },
];

/* ---------- the Lab: how artifacts work ---------- */
export const ARTIFACTS = {
  lead: 'An artifact is something Claude makes that you can keep, open again and show someone. A chat is a conversation at the counter. An artifact is the thing you carry out of the shop.',
  steps: [['You ask', 'Say what it’s for and who will use it.'], ['Claude builds', 'It opens next to the chat, and you’ll find it later in the Artifacts tab.'], ['You steer', 'Ask for one change at a time. Older versions are kept.'], ['You decide who sees it', 'It’s only yours until you share it.']],
  facts: [
    ['On your phone', 'You can make, open and edit artifacts. Changing who can see one needs the web or the desktop app.'],
    ['Saving what you type', 'An artifact that remembers things needs a paid plan. Anthropic lists it for the web and desktop app, so test it on your phone before you trust it.'],
    ['Claude inside an artifact', 'A page can ask Claude questions by itself, but not in the phone apps yet.'],
    ['As a real app', 'On a computer, the Claude desktop app can install one with its own window. It still needs internet.'],
    ['Other people’s artifacts', 'They run their maker’s code. Never type a password into one.'],
  ],
  ideas: [
    ['One-question helper', 'Answers the one thing someone keeps asking you.', 'Make a page that answers one question I get asked all the time. Ask me what the question is, then make the answer impossible to miss on a phone.'],
    ['Decision table', 'Two or three choices, side by side, with your own scores.', 'Build a page that helps me choose between a few options. I should be able to add options, score each one from 1 to 5, and change how much each thing matters. Show me when the winner is close.'],
    ['Practice drill', 'The same skill, a new question every time.', 'Build a practice page for [skill]. Give me a new question each time, make me answer before I see the solution, and bring back the ones I missed.'],
    ['Before and after', 'Two versions of your work and what changed.', 'Build a page where I paste two versions of my code or writing. Highlight what changed, and ask me why I changed it before you give your opinion.'],
    ['Explain it by moving it', 'A slider for the thing you don’t understand.', 'I don’t understand [topic]. Build me a page with one or two sliders so I can see what changes when I move them. Ask me to predict before each move.'],
    ['Portfolio page', 'Your projects, what each one taught you, and a link.', 'Help me build a one-page portfolio. Interview me about three things I’ve made: the problem, what I tried, what broke, and what I learned. Use my words.'],
  ],
};

/* ---------- the Lab: how MCP works ---------- */
export const MCP = {
  lead: 'MCP is a shared plug. Before phone chargers matched, every phone needed its own. MCP lets one Claude plug into many apps, files and devices. A “server” is the small program on the other end of the plug.',
  steps: [['Claude reads the menu', 'The server lists its tools, like “read a file” or “press Volume Up”.'], ['You ask for something', 'Claude picks the tool that fits.'], ['You allow it', 'Claude asks before it uses a tool you haven’t approved.'], ['The server does it', 'It sends the result back, and Claude explains it.']],
  facts: [
    ['Local server', 'A program on your laptop. It works while the Claude desktop app is open. Good for your own files and your own TV.'],
    ['Connector', 'A server on the internet, like Gmail or Spotify. Once it’s connected, it works on your phone too.'],
    ['Desktop extension', 'A local server packed into one file, so you install it with a click.'],
    ['Free plan', 'You can add one custom connector of your own. Paid plans allow more.'],
  ],
  safety: [['Who made it?', 'Choose the company’s own server. A local one can do anything on your laptop that you can.'], ['What can it change?', 'Start with read-only, one folder, one repository.'], ['Did I ask for this?', 'If Claude wants to do something you didn’t request, say no. A web page or email can hide instructions.'], ['Where’s the key?', 'Never paste a password or key into a chat, a screenshot or a public repository.']],
  build: [
    ['Due-date reader', 'Easy', 'Reads your deadlines file and says what’s next.'],
    ['Notes finder', 'Easy', 'Searches one folder of your own notes.'],
    ['Unit helper', 'Easy', 'Does the conversions you keep looking up, and shows its math.'],
    ['TV remote', 'Medium', 'Turns the Lab’s TV script into a tool Claude can press.'],
    ['Flashcard box', 'Medium', 'Keeps your cards in a small database and quizzes you on the weak ones.'],
    ['My week on GitHub', 'Medium', 'Reads what you built this week with a read-only key and writes the summary.'],
  ],
  buildPrompt: 'My first MCP server works. Help me build the next one: [name it and say what it should do]. Start from the code I already have, give it read-only access first, and make one tool at a time. Before each step, ask me to predict what will happen.',
  repos: [
    ['Web Dev for Beginners', 'https://github.com/microsoft/Web-Dev-For-Beginners', '24 lessons in HTML, CSS and JavaScript, with a typing game and a space game to build. Start here.'],
    ['MCP for Beginners', 'https://github.com/microsoft/mcp-for-beginners', 'A free course on building servers, with JavaScript and Python examples.'],
    ['Project-based learning', 'https://github.com/practical-tutorials/project-based-learning', 'A long list of “build this” tutorials, sorted by language.'],
    ['Build your own X', 'https://github.com/codecrafters-io/build-your-own-x', 'Make a tiny version of something famous, like Git or a database. Harder. Save it for later.'],
    ['IoT for Beginners', 'https://github.com/microsoft/IoT-For-Beginners', 'Sensors and small devices. Read it before you buy any parts.'],
  ],
  repoPrompt: 'Open this repository: [link]. I’m a beginner. Give me a tour: what it does, the one file I should read first, and which part I could safely change. Then give me one small challenge in it and don’t tell me the answer.',
};

/* ---------- project finder ---------- */
// [id, label, general starting answer, hint]
export const FIELDS = [
  ['domain', 'Areas to explore', 'Open-ended discovery. Start with student life, my home, my hobbies and learning, then surprise me.'],
  ['skills', 'My skills', 'Beginner. I know some HTML and CSS and I’m learning JavaScript.'],
  ['tools', 'What I have', 'An iPhone with the Claude app, a Windows laptop and a GitHub account. Don’t assume I own sensors, circuit boards or power tools.', 'Add anything else you own. An old phone, hand tools or a printer opens up more ideas.'],
  ['time', 'My time', 'About 3 to 5 hours a week, so the first version has to be small.', 'A guess. Put in your real number.'],
  ['budget', 'My budget', 'Keep it free or close to free. Always show me a free option first, and tell me the full cost before suggesting anything I’d have to buy.', 'A guess. Put a real number here if you have one.'],
  ['type', 'Kind of project', 'Open to anything. Web pages are what I can build today. I’m also interested in simple physical things, and mixes of the two.'],
  ['env', 'Where it has to work', 'Web pages that work in a phone browser and on a computer, with nothing to install.'],
  ['privacy', 'Privacy', 'Private by default. Keep my personal data on my own devices or in my own private repository.', 'A guess. Change it if the cloud is fine for everything.'],
  ['who', 'Who it should help', 'Me first. If it works for me, then other people with the same problem.', 'A guess: you first.'],
  ['goal', 'Main goal', 'Solve a real problem in my own life, learn software engineering by building it, and end up with something I can show an employer.'],
  ['limits', 'Anything else that matters', 'Use plain language with no jargon, and explain things with real-life examples. Teach me as we go: before you show me what code does, make me predict it. Tell me when an idea is weak.'],
  ['task', 'What I want right now', 'Run an open-ended invention search. Ask me what bugged me this week, then look for problems I haven’t noticed.'],
  ['extra', 'Extra instructions', 'Work in stages. First do Parts A to C, then stop and let me react. After that, do Part D one idea at a time, then Parts E to G. If you can’t check something, say so.', 'This keeps you from getting everything in one giant reply.'],
];

export const STEPS = [
  ['Find the real problem', 'Claude interviews you. No ideas yet.', `Help me find a problem worth solving. Use plain language, and don’t suggest any projects yet.

About me
- Skills: {{skills}}
- What I have: {{tools}}
- Areas to look at: {{domain}}

Interview me about the last two weeks. Ask one question at a time, six at most: what I put off, what I did twice, what I forgot, and where I made up my own workaround.

Then list the 5 frustrations that sound most real. Write each one like this: “When I’m trying to ___ during ___, I struggle because ___, so ___ happens.” Put the one that costs me the most first, and tell me which ones you’re guessing about.`],
  ['Get eight ideas, cut three', 'Send this in the same chat.', `Use those frustrations. Give me exactly 8 project ideas, and make them different kinds of things, not eight apps.

My limits
- Kind of project: {{type}}
- Time: {{time}}
- Budget: {{budget}}
- Where it has to work: {{env}}
- Privacy: {{privacy}}
- Who it helps: {{who}}
- Goal: {{goal}}

No to-do apps, no note apps, no copies of famous apps. For each idea, search the web for tools that already do it. If one is good enough that I shouldn’t build mine, say so.

Show all 8 in a small table: name, what it is, how useful for me (1 to 5), how doable for me (1 to 5). Then cut the 3 weakest and tell me why. Stop there and let me react.`],
  ['Try to break the best one', 'Better to find the crack now than after ten hours.', `I’m leaning toward this idea: [type your pick]

Argue against it as four people: a busy student who won’t open it twice, an engineer, someone who sells a competing product, and me on my busiest week.

Then design one test I can do this week with no code, in under 30 minutes. Tell me what result means “keep going” and what result means “drop it”.`],
  ['Build it in three sessions', 'Small enough to finish.', `Here’s how the test went: [type what happened]

Plan the smallest version that proves the idea, in three work sessions. My time: {{time}}
For each session, tell me what I build, what should work at the end, and how I check it. List what we’re leaving out for now.

Then start session 1 as my tutor. Show me one small piece at a time and wait for me before moving on.
{{limits}}`],
];

// [id, name, kind, the frustration, what you'd make, what you'd learn, the test with no code]
export const IDEAS = [
  ['guess', 'Guess the code', 'Learning game', 'I read code and nod, but I can’t say what it will do.', 'A page that shows a few lines, changes one value, and makes you guess before it runs.', 'Changing a page with JavaScript', 'Write five on index cards: code on the front, result on the back. Are they hard enough to make you think?'],
  ['fits', 'What fits in 50 minutes', 'Decision helper', 'I sit down to study and spend the first ten minutes choosing what to do.', 'Enter your assignments once. Pick 50 or 90 minutes and it names the single best thing to work on, and why.', 'Sorting, dates and writing your own rules', 'Before your next three study blocks, rank your tasks on paper by due date and size. Does the rule pick well?'],
  ['oldphone', 'Old phone, new job', 'Reusing a device', 'My plan is on paper in another room when I need it.', 'If you have an old phone, prop it on your desk as a sign that shows only what you’re doing now and what’s next.', 'Page layout, clocks and full-screen pages', 'Tape a sticky note with “now” and “next” to your desk for two days. Did you look at it?'],
  ['submit', 'Before you submit', 'Homework checker', 'I lose points on small HTML things I could have caught.', 'Paste your HTML and get a short list: images with no description, form boxes with no label, a missing page title.', 'Reading HTML with JavaScript, and making pages everyone can use', 'Check your last three assignments by hand for those three mistakes. How many turn up?'],
];

export const ideaPrompt = (x) => `I want to explore this project: ${x[1]}.

The problem: ${x[3]}
The idea: ${x[4]}

Before we build anything, search the web for tools that already do this. If one is good enough, tell me not to build mine. If there’s a gap, say exactly what it is.

Then help me run this first test: ${x[6]}

If it passes, plan a tiny first version I can finish in three sessions. I’m a beginner with HTML, CSS and JavaScript. Use plain language, and make me predict what code does before you explain it.`;

/* ---------- prompt maker ---------- */
export const SHAPES = ['a short answer', 'a step-by-step list', 'a table', 'a document I can edit', 'a page I can tap and use', 'one question at a time'];
export const MOVES = [
  ['Ask me first', 'Before you start, ask me the questions you need answered. One at a time.', 'Stops Claude from guessing what you meant.'],
  ['Give me three options', 'Give me three clearly different options and say who each one suits.', 'The first idea is rarely the best one. Comparing shows you what you like.'],
  ['Argue against me', 'Point out the weakest part of my plan and argue against it.', 'Claude can be too agreeable. This gives it permission to push back.'],
  ['Say what you’re unsure of', 'Tell me which parts you’re sure about and which parts you’re guessing.', 'Shows you where to double-check.'],
  ['Show your sources', 'Search the web and link the source for every fact.', 'You can open the link and see for yourself.'],
  ['Make me guess first', 'Make me predict the answer before you explain it.', 'Guessing first helps things stick, even when the guess is wrong.'],
  ['Plain words', 'Use plain words and one everyday example for each idea.', 'Turns a textbook answer into one you can repeat to a friend.'],
  ['Check your work', 'Before you finish, check your work against what I asked and fix what’s missing.', 'Catches skipped steps in long jobs.'],
  ['Keep it to one screen', 'Keep it short enough to read on one phone screen.', 'Forces Claude to choose what matters.'],
];
// [name, what most people type, goal, context, material, shape, moves]
export const PRESETS = [
  ['Plan my week', 'help me with my schedule', 'Plan my week so it still works if two classes get busy at once.', 'I’m a college student. I study best in the morning. I keep one full rest day.', 'a photo of my current schedule', 2, [0, 2]],
  ['Study for a test', 'quiz me on chapter 5', 'Help me find out what I don’t really understand before my test.', 'The test uses real situations, not definitions.', 'my notes and the chapter', 5, [5, 6]],
  ['Fix my code', 'my code doesn’t work', 'Help me find out why my form doesn’t look right on a phone.', 'I’m learning HTML and CSS. I want to find the mistake myself.', 'my HTML file and a screenshot of the problem', 1, [5, 3]],
  ['Write an email', 'write an email to my professor', 'Write a short, polite email asking my professor for two more days on an assignment.', 'I’ve turned in everything else on time. I want to be honest and not over-explain.', '', 0, [1]],
  ['Invent something', 'give me project ideas', 'Help me turn one small annoyance into a project I could build in three sessions.', 'I’m a beginner with HTML, CSS and JavaScript. It should cost nothing.', '', 5, [0, 2]],
];
