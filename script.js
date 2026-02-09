// Initialize Plot
    const plotDiv = document.getElementById('plot-area');

    function loadSample() {
        // Sample Schlumberger Data (Center Position, Spacing L, Resistivity)
        const sampleData = 
`Center,L,Rho
5, 1.5, 120
5, 2.5, 110
5, 4.0, 90
5, 6.0, 85
10, 1.5, 130
10, 2.5, 95
10, 4.0, 45
10, 6.0, 40
15, 1.5, 125
15, 2.5, 100
15, 4.0, 50
15, 6.0, 48
20, 1.5, 140
20, 2.5, 135
20, 4.0, 120
20, 6.0, 115
25, 1.5, 150
25, 2.5, 145
25, 4.0, 140
25, 6.0, 130`;
        document.getElementById('csvInput').value = sampleData;
        processAndPlot();
    }

    function processAndPlot() {
        const raw = document.getElementById('csvInput').value.trim();
        if (!raw) return alert("Please enter data first.");

        const lines = raw.split('\n');
        const x = []; 
        const y = []; 
        const z = []; 

        let maxRho = 0;
        let minRho = 99999;

        lines.forEach((line, index) => {
            if (index === 0 && /[a-zA-Z]/.test(line)) return;

            const parts = line.split(/[,\t]+/).map(parseFloat);
            if (parts.some(isNaN)) return;

            let cx, depth, rho;

            if (parts.length === 3) {
                cx = parts[0];
                depth = parts[1]; 
                rho = parts[2];
            } else if (parts.length >= 5) {
                cx = index; 
                depth = parts[0]; 
                rho = parts[2];
            } else {
                return;
            }

            const invert = document.getElementById('invertDepth').checked;
            
            x.push(cx);
            y.push(invert ? -depth : depth);
            z.push(rho);

            if (rho > maxRho) maxRho = rho;
            if (rho < minRho) minRho = rho;
        });

        document.getElementById('stats').style.display = 'block';
        document.getElementById('stat-count').innerText = x.length;
        document.getElementById('stat-max').innerText = maxRho.toFixed(1);
        document.getElementById('stat-min').innerText = minRho.toFixed(1);

        render3D(x, y, z);
    }

    function render3D(xData, yData, zData) {
        const trace1 = {
            x: xData,
            y: yData,
            z: zData,
            mode: 'markers',
            marker: {
                size: 6,
                color: zData,
                colorscale: 'Jet', 
                opacity: 0.8,
                showscale: true,
                colorbar: { title: 'Resistivity (Ohm-m)' }
            },
            type: 'scatter3d',
            name: 'Measurements'
        };

        const trace2 = {
            x: xData,
            y: yData,
            z: zData,
            opacity: 0.5,
            color: '#00bcd4',
            type: 'mesh3d',
            intensity: zData,
            colorscale: 'Jet',
            name: 'Interpolation'
        };

        const layout = {
            title: 'Subsurface Resistivity Model',
            paper_bgcolor: '#121212',
            plot_bgcolor: '#121212',
            font: { color: '#e0e0e0' },
            margin: { l: 0, r: 0, b: 0, t: 40 },
            scene: {
                xaxis: { title: 'Distance (m)', color: '#fff' },
                yaxis: { title: 'Depth (Pseudo)', color: '#fff' },
                zaxis: { title: 'Resistivity (Ohm-m)', color: '#fff' },
                aspectmode: 'manual',
                aspectratio: { x: 2, y: 1, z: 1 },
                camera: { eye: { x: 1.5, y: -1.5, z: 1.5 } }
            }
        };

        Plotly.newPlot('plot-area', [trace1, trace2], layout, {responsive: true});
    }

    // --- PRINT PDF LOGIC ---
    function printReport() {
        // 1. Switch to LIGHT mode for printing
        const lightLayout = {
            paper_bgcolor: '#ffffff',
            plot_bgcolor: '#ffffff',
            font: { color: '#000000' },
            scene: {
                xaxis: { color: '#000000', gridcolor: '#eeeeee' },
                yaxis: { color: '#000000', gridcolor: '#eeeeee' },
                zaxis: { color: '#000000', gridcolor: '#eeeeee' }
            }
        };

        Plotly.relayout('plot-area', lightLayout).then(() => {
            // 2. Wait 300ms for canvas to redraw, then Print
            setTimeout(() => {
                window.print();
                
                // 3. Wait for Print Dialog to close (approximate), then Revert to Dark Mode
                setTimeout(() => {
                    const darkLayout = {
                        paper_bgcolor: '#121212',
                        plot_bgcolor: '#121212',
                        font: { color: '#e0e0e0' },
                        scene: {
                            xaxis: { color: '#ffffff', gridcolor: '#444444' },
                            yaxis: { color: '#ffffff', gridcolor: '#444444' },
                            zaxis: { color: '#ffffff', gridcolor: '#444444' }
                        }
                    };
                    Plotly.relayout('plot-area', darkLayout);
                }, 1000); // Delay allows print dialog to capture before reverting
            }, 300);
        });
    }

    // Load sample on init
    setTimeout(loadSample, 500);