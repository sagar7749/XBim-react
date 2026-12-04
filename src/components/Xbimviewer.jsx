import { useEffect, useRef, useState } from 'react';
import { LoaderOverlay, Grid, NavigationCube, Viewer, ViewType, CameraType, InteractiveClippingPlane } from '@xbim/viewer';

// `model` is either a URL to a .wexbim file or a Blob/File with .wexbim data
// eslint-disable-next-line react/prop-types
const Xbimviewer = ({ model }) => {
    const viewerInstance = useRef(null);
    const viewerInstance2 = useRef(null);
    const overlayInstance = useRef(null);
    const gridInstance = useRef(null);
    const cubeInstance = useRef(null);
    const clippingPlaneInstance = useRef(null);
    const loadedIds = useRef({ main: null, mini: null });

    const [cubeStopped, setCubeStopped] = useState(false);
    const [gridStopped, setGridStopped] = useState(false);

    const [gamma, setGamma] = useState(1.0);
    const [contrast, setContrast] = useState(1.0);
    const [brightness, setBrightness] = useState(0.0);

    // Create both viewers once
    useEffect(() => {
        if (viewerInstance.current) return; // guard against StrictMode double-run

        const viewer = new Viewer("xBIM-viewer");
        viewerInstance.current = viewer;
        const viewer2 = new Viewer("viewer2");
        viewerInstance2.current = viewer2;

        const overlay = new LoaderOverlay();
        overlayInstance.current = overlay;
        viewer.addPlugin(overlay);

        viewer.cameraProperties.fov = 53;
        viewer.background = [0, 0, 0, 0];
        viewer.hoverPickEnabled = true;

        const plane = new InteractiveClippingPlane();
        clippingPlaneInstance.current = plane;
        viewer.addPlugin(plane);
        plane.stopped = true;

        const grid = new Grid();
        grid.zFactor = 20;
        grid.colour = [0, 0, 0, 0.8];
        gridInstance.current = grid;
        viewer.addPlugin(grid);

        const cube = new NavigationCube();
        cube.ratio = 0.05;
        cube.passiveAlpha = cube.activeAlpha = 1.0;
        cube.minSize = 150;
        cubeInstance.current = cube;
        viewer.addPlugin(cube);

        viewer.on('loaded', (e) => {
            loadedIds.current.main = e.model;
            viewer.start();
            overlay.hide();
            viewer.show(ViewType.DEFAULT, undefined, undefined, false);
        });
        viewer2.on('loaded', (e) => {
            loadedIds.current.mini = e.model;
            viewer2.start();
        });
        viewer.on('error', () => overlay.hide());

        const sync = () => {
            viewer2.mvMatrix = viewer.mvMatrix;
            window.requestAnimationFrame(sync);
        };
        window.requestAnimationFrame(sync);
    }, []);

    // Swap the model whenever a new one comes in
    useEffect(() => {
        const viewer = viewerInstance.current;
        const viewer2 = viewerInstance2.current;
        if (!viewer || !model) return;

        if (loadedIds.current.main !== null) {
            viewer.unload(loadedIds.current.main);
            loadedIds.current.main = null;
        }
        if (loadedIds.current.mini !== null) {
            viewer2.unload(loadedIds.current.mini);
            loadedIds.current.mini = null;
        }

        overlayInstance.current?.show();
        viewer.load(model);
        viewer2.loadAsync(model);
    }, [model]);

    useEffect(() => {
        if (gridInstance.current) gridInstance.current.stopped = gridStopped;
    }, [gridStopped]);

    useEffect(() => {
        if (cubeInstance.current) cubeInstance.current.stopped = cubeStopped;
    }, [cubeStopped]);

    useEffect(() => {
        if (viewerInstance.current) viewerInstance.current.gamma = parseFloat(gamma);
    }, [gamma]);

    useEffect(() => {
        if (viewerInstance.current) viewerInstance.current.contrast = parseFloat(contrast);
    }, [contrast]);

    useEffect(() => {
        if (viewerInstance.current) viewerInstance.current.brightness = parseFloat(brightness);
    }, [brightness]);

    const setNavigationMode = (mode) => {
        if (viewerInstance.current) viewerInstance.current.navigationMode = mode;
    };

    const setViewType = (viewType) => {
        if (viewerInstance.current) viewerInstance.current.show(viewType);
    };

    const zoomToSelection = () => {
        if (viewerInstance.current) viewerInstance.current.zoomToSelection();
    };

    const clip = () => {
        if (clippingPlaneInstance.current) clippingPlaneInstance.current.stopped = false;
    };

    const hideClippingControl = () => {
        if (clippingPlaneInstance.current) clippingPlaneInstance.current.stopped = true;
    };

    const unclip = () => {
        if (viewerInstance.current) viewerInstance.current.unclip();
        if (clippingPlaneInstance.current) clippingPlaneInstance.current.stopped = true;
    };

    const clipBox = () => {
        if (viewerInstance.current) {
            const planes = [
                { direction: [1, 0, 0], location: [3000, 0, 0] },
                { direction: [0, 1, 0], location: [0, 2000, 0] },
                { direction: [0, 0, 1], location: [0, 0, 1000] },
                { direction: [-1, 0, 0], location: [-3000, 0, 0] },
                { direction: [0, -1, 0], location: [0, -2000, 0] },
                { direction: [0, 0, -1], location: [0, 0, -1000] }
            ];
            viewerInstance.current.sectionBox.setToPlanes(planes);
            viewerInstance.current.zoomTo();
        }
    };

    const releaseClipBox = () => {
        if (viewerInstance.current) {
            viewerInstance.current.sectionBox.clear();
            viewerInstance.current.zoomTo();
        }
    };

    const setCameraType = (cameraType) => {
        if (viewerInstance.current) viewerInstance.current.camera = cameraType;
    };

    return (
        <div className="ViewerWrapper">
            <canvas id="xBIM-viewer"></canvas>
            <div className="mini-viewer">
                <canvas id="viewer2" />
            </div>
            <div className="right-panel">
                <div>
                    <button onClick={() => setNavigationMode('orbit')}>Orbit</button>
                    <button onClick={() => setNavigationMode('free-orbit')}>Free orbit</button>
                    <button onClick={() => setNavigationMode('pan')}>Pan</button>
                    <button onClick={() => setNavigationMode('zoom')}>Zoom</button>
                    <button onClick={() => setNavigationMode('look-around')}>Look around</button>
                    <button onClick={() => setNavigationMode('walk')}>Walk</button>
                </div>
                <div>
                    <button onClick={() => setViewType(ViewType.DEFAULT)}>Default</button>
                    <button onClick={() => setViewType(ViewType.FRONT)}>Front</button>
                    <button onClick={() => setViewType(ViewType.BACK)}>Back</button>
                    <button onClick={() => setViewType(ViewType.TOP)}>Top</button>
                    <button onClick={() => setViewType(ViewType.BOTTOM)}>Bottom</button>
                    <button onClick={() => setViewType(ViewType.LEFT)}>Left</button>
                    <button onClick={() => setViewType(ViewType.RIGHT)}>Right</button>
                    <button onClick={zoomToSelection}>Zoom to selection</button>
                </div>
                <div>
                    <button onClick={clip}>Clip model</button>
                    <button onClick={hideClippingControl}>Hide control</button>
                    <button onClick={unclip}>Reset clipping</button>
                    <button onClick={clipBox}>Clip model with box</button>
                    <button onClick={releaseClipBox}>Release clip box</button>
                </div>
                <div>
                    <button onClick={() => setCameraType(CameraType.PERSPECTIVE)}>Perspective</button>
                    <button onClick={() => setCameraType(CameraType.ORTHOGONAL)}>Orthographic</button>
                </div>
                <div>
                    Grid and navigation cube
                    <br />
                    <button onClick={() => setCubeStopped(true)}>Stop cube</button>
                    <button onClick={() => setCubeStopped(false)}>Start cube</button>
                    <button onClick={() => setGridStopped(true)}>Stop grid</button>
                    <button onClick={() => setGridStopped(false)}>Start grid</button>
                </div>
                <div>
                    Gamma:
                    <input type="range" name="gamma" min="0" max="5" step="0.1" value={gamma} onChange={(e) => setGamma(e.target.value)} />
                    Contrast:
                    <input type="range" name="contrast" min="0" max="5" step="0.1" value={contrast} onChange={(e) => setContrast(e.target.value)} />
                    Brightness:
                    <input type="range" name="brightness" min="-1" max="1" step="0.1" value={brightness} onChange={(e) => setBrightness(e.target.value)} />
                </div>
            </div>
        </div>
    );
};

export default Xbimviewer;
