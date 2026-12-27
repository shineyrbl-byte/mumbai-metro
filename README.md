# Mumbai Metro

Draw the lines. The city will do the rest, mostly against you.

**Play it: https://shineyrbl-byte.github.io/mumbai-metro/**

![Mumbai Metro](screenshot.png)

## How to play

Pull coloured lines through the stations, put trains on them, and bring people to a station with their shape. New stations open all the time, the creek needs tunnels, and every week you choose a present from the city. If one platform is too full for too long, it is over.

## How it works

An invented map with invented stations, inspired by the wonderful Mini Metro, with its own code and drawings. People change trains when it helps them. The tests let a simple planner build a network, count that nobody gets lost, and compare it with somebody who draws one line and goes home.

Plain HTML, CSS and JavaScript. No build step and no accounts. The rules are in `logic.js` and the screen is in `app.js`.

## Run it

```
npm run dev
npm test
```

Then open http://localhost:4190.
