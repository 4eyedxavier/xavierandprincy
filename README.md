# Journal ni Xibyir og Prinsai ♡
Open `index.html` in a browser.
- Words: edit `js/content.js` (replace everything in [brackets]; set captions and dates per photo in `photos`).
- Photos: put photo-1.jpg to photo-6.jpg, kiss.jpg and vow.jpg in `assets/images/`. The files are not altered; they are only displayed.
- To give it to her, send the whole folder (zipped) or host it. Anyone with the files or link can read it.

## Songs
Edit `CONTENT.songs` in `js/content.js`. Put album art in `assets/images/`.

## Supabase (optional)
Without it, the site uses `content.js`. To edit online instead: run `supabase/schema.sql`, put the URL and publishable (anon) key in `js/config.js` (never the service_role key), then add rows in the Table Editor and tick `published`. Upload pictures to the `media` bucket. `images` is a list like `[{"url":"https://..."}]`. If you ran an earlier version of the script, drop its "admin all" and "admin files" policies and turn off sign-ups.

## Deployment and backups
Upload the folder to a static host. YouTube embeds often fail from a local file. Anyone with the link can read the site. Keep a copy of this folder; with Supabase, also export the tables and bucket.

## Playback
Click a song to play it. Spotify may give only a short preview unless the listener is signed in. YouTube may show ads or block some videos from playing on other sites. Host the site; YouTube often fails from a local file. Leaving a music room stops the song.

## Grade 12 Vow
Write the letter in `js/vow-letter.js`. It does not change the vow page inside Our Stories.

## Song collections (swapped)
If you keep your own older `content.js`, swap the names `princy:` and `xavier:` inside `CONTENT.songs`. If you use Supabase and already added songs, run: `update songs set collection = case collection when 'princy' then 'xavier' else 'princy' end;` (once only).
