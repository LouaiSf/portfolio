# Louai Soufi, portfolio

One clear page with all my work, and a small 3D city to explore it with a robot guide. Built with Next.js and Three.js.

- `src/data/site.ts`: all the text (projects, experience, awards, tour lines)
- `src/city/`: the 3D city (`world.ts` places, `engine.ts` camera and effects, `robot.ts` the guide)
- `src/components/`: the interface
- `/`: the main page, light and without 3D. Its card texts are the `short` lines in `site.ts`, and its pictures (`public/city/s`) are stills of the city
- `/explore`: the 3D city. Add `?light` to the address to see the lighter version that phones get

Run it with `npm install`, then `npm run dev`. The contact form uses `NEXT_PUBLIC_WEB3FORMS_KEY`; without it, the form opens the visitor's email app.

City buildings, cars and street models: KayKit City Builder Bits by Kay Lousberg (CC0). The landmarks and the robot are made in code.
