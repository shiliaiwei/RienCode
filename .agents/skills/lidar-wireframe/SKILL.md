---
name: lidar-wireframe
description: RienCode interactive terrain, WebGL survey geometry, and language card art.
---
# LiDAR terrain and card art
Follow ../riencode-learning/SKILL.md for the primary course design.

Use a true 3D survey model with black occluding faces, teal forest points, measured elevation contours, cutaway strata, a winding river and pipeline, white lattice towers with sagging cables and sparse lime signals. Use the existing procedural renderer in components/lidar/terrain.ts. Fit the survey bounds across viewport shapes, allow drag and arrow-key orbit, tap or Enter to pulse, keep vertical touch scrolling, pause offscreen, and honor reduced motion. Provide a locally rendered still for unavailable WebGL.

Keep the hero free of controls. Extend the terrain language to each of the three course illustrations with a local HTML5, CSS3 or JavaScript mark, subtle depth, sampled ridgelines and rings. Avoid duplicate cards and avoid screenshots as site assets.
