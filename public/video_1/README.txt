
IPL PLAYER POINT CLOUD

Files:
- positions.bin       Frame-major Float32 XYZ coordinates
- colours.bin         Frame-major RGB Uint8 colours
- visibility.bin      Frame-major Uint8 visibility flags
- metadata.json       Frame count, FPS and dimensions
- player_pointcloud.npz  Compressed Python archive

Array shapes:
positions:  [frames, points, 3]
colours:    [frames, points, 3]
visibility: [frames, points]

Coordinates are normalised.
Use metadata.json for frame timing.

For Three.js:
Load the three binary files as ArrayBuffers.
Use the positions and colours as geometry attributes.
Use visibility as a custom shader attribute to hide
particles outside the player segmentation mask.

NOTE:
This is a screen-space 2.5D reconstruction, not a
complete 360-degree human reconstruction.
Particle indices are sampled at fixed image locations;
they are not guaranteed to track the same body surface
point between frames.
