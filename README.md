# xBIM IFC Viewer — React frontend

Upload an IFC (BIM) file, convert it to wexBIM on a .NET backend, and explore it in 3D in the browser with [@xbim/viewer](https://www.npmjs.com/package/@xbim/viewer): orbit/pan/walk navigation, standard views, clipping planes, section box, perspective/orthographic camera and a synced mini-map.

The page opens with a sample house already loaded, so the viewer works even before you upload anything.

**Backend:** [Xbim_React-dotnet](https://github.com/sagar7749/Xbim_React-dotnet) (ASP.NET Core 8 + xBIM Toolkit)

## Stack

React 18 · Vite · @xbim/viewer (WebGL) · axios

## Run locally

```bash
npm install
npm run dev          # http://127.0.0.1:5173
```

Start the backend too (it listens on `http://localhost:5084`), see the backend repo.

## Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the .NET conversion API | `http://127.0.0.1:5084` |

Set it in Vercel → Project → Settings → Environment Variables, then redeploy.

## How it works

1. The user picks an `.ifc` file and it is posted to `POST /api/bimconversion/convert`.
2. The backend builds the 3D geometry with xBIM and returns the `.wexbim` file in the response.
3. The frontend passes that Blob straight to the viewer. Nothing is stored on the server.

`public/sample/` holds the sample model shown on first load and a sample IFC to try the upload with.
