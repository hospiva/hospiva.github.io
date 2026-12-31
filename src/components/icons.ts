/** Line icons on a 256 x 256 grid, drawn with a round pen. A page carries only the ones it uses. */
export const icons = {
  implant: { path: "M80 36h96v36H80ZM96 92h64M100 120h56M104 148h48M110 176h36M128 176v44", pen: 20 },
  crown: {
    path: "M80 40c24-12 40 0 48 0s24-12 48 0c28 14 24 60 12 96-8 24-10 80-30 80-14 0-14-52-30-52s-16 52-30 52c-20 0-22-56-30-80-12-36-16-82 12-96ZM70 100h116",
    pen: 20,
  },
  rootCanal: {
    path: "M80 40c24-12 40 0 48 0s24-12 48 0c28 14 24 60 12 96-8 24-10 80-30 80-14 0-14-52-30-52s-16 52-30 52c-20 0-22-56-30-80-12-36-16-82 12-96ZM110 84v64M146 84v64",
    pen: 20,
  },
  extraction: { path: "M36 220 124 132M124 132l76-76c18-18 40 4 22 22l-76 76ZM108 148l20 20", pen: 20 },
  remove: { path: "M64 64l128 128M192 64 64 192", pen: 24 },
  arrow: { path: "M40 128h168M148 68l60 60-60 60", pen: 20 },
  pause: { path: "M96 64v128M160 64v128", pen: 28 },
  play: { path: "M88 56v144l112-72Z", pen: 20 },
  sound: { path: "M40 104v48h36l52 40V64L76 104ZM168 96c20 18 20 46 0 64M196 68c36 34 36 86 0 120", pen: 20 },
  mute: { path: "M40 104v48h36l52 40V64L76 104ZM176 104l48 48M224 104l-48 48", pen: 20 },
  replay: { path: "M60 92a80 80 0 1 1-10 64M56 48v48h48", pen: 22 },
  lock: { path: "M56 116h144v92H56ZM88 116V84a40 40 0 0 1 80 0v32", pen: 20 },
};
export type IconName = keyof typeof icons;
