# Tic-Tac-Toe

**[Play it live](https://mohamedzainalabdeen.github.io/tictactoe/)**

A calm pencil-and-paper take on a classic, built with vanilla JavaScript. No dependencies, no build step.

## Features
- Two players, or play the computer: Easy, Medium, Hard (Minimax with alpha-beta pruning; unbeatable on 3×3)
- 3×3, 4×4 and 5×5 boards (4 in a row on the larger ones)
- Choose X or O; the starting player alternates each round
- Saved scores, settings and unfinished rounds
- Undo, keyboard play (arrows, Enter, 1-9 on 3×3), sounds, light and dark themes
- Installable PWA that works offline

## Run
```bash
python3 -m http.server 8000   # open http://localhost:8000
npm test                      # requires Node.js 20+
```

## Structure
```
src/js/core/   game rules, AI, storage
src/js/ui/     board and sounds
src/js/main.js app flow
tests/         unit tests
```

## Author
**Mohamed Zain Alabdeen**, Full-Stack Developer: [GitHub](https://github.com/MohamedZainAlabdeen)

## License
[MIT](LICENSE)
