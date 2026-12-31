/**
 * The film of the home page, or null while there is none.
 * "home" stands for src/assets/film/home-poster-{mobile,desktop}.jpg.
 * With footage it also stands for home-{mobile,desktop}.{av1,h264}.mp4.
 * Mobile is 9:16 (poster 4:5) and is used below 640 px, desktop is 16:9.
 * The tests read this value too, so this module must not import assets.
 */
export const homeFilm: { name: string; footage: { sound: boolean } | null } | null = null;
