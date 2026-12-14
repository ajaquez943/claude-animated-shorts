# Blender pipeline

Videos are now built as Blender Python scripts and rendered on the PC's GPU.

- `lib/kit.py`: scenes, city, rain, lights, cameras and the VSE edit (shots + sound + captions -> MP4). Works in Blender 4.2 and 5.x.
- `lib/monster.py`: the procedural kaiju (mesh, plates, teeth, eyes, rig, glow controls).
- `episodes/*.py`: one script per video. Each shot is its own scene with its own frame range (1001.., 2001.., ...), sharing the monster and city.
- `assets/`: audio for the episodes.
- `out/`: renders (not committed).

Render on Windows, from the repo folder:

    powershell -ExecutionPolicy Bypass -File .\render.ps1 godzilla_teaser

Test one frame in the cloud (bpy module, no sound): `python blender/episodes/godzilla_teaser.py -- --preview --still 70`
