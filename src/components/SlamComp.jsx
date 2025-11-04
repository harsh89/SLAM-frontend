import { useRef, useEffect, useState } from 'react';

const SlamComp = () => {
    const canvasRef = useRef(null);
    const ctxRef = useRef(null);
    const animationFrameRef = useRef(null);
    const [data, setData] = useState(null);

    // Initialize canvas context once
    useEffect(() => {
        if (canvasRef.current) {
            ctxRef.current = canvasRef.current.getContext("2d");
        }
    }, []);

    // WebSocket connection
    useEffect(() => {
        const ws = new WebSocket('ws://localhost:3000/api/slam');
        ws.onmessage = (msg) => {
            setData(JSON.parse(msg.data));
        };

        return () => {
            ws.close();
        };
    }, []);

    // Optimized drawing with requestAnimationFrame
    useEffect(() => {
        if (!data || !ctxRef.current) return;

        // Cancel any pending animation frame
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }

        // Use requestAnimationFrame for smooth rendering
        animationFrameRef.current = requestAnimationFrame(() => {
            const ctx = ctxRef.current;
            if (!ctx) return;

            // Clear canvas
            ctx.clearRect(0, 0, 800, 600);

            // Group operations by color to reduce fillStyle changes
            const occupied = [];
            const free = [];

            data.map.forEach(p => {
                if (p.occupied) {
                    occupied.push(p);
                } else {
                    free.push(p);
                }
            });

            // Draw occupied cells (black)
            ctx.fillStyle = "black";
            occupied.forEach(p => {
                ctx.fillRect(p.x * 20, p.y * 20, 2, 2);
            });

            // Draw free cells (lightgray)
            ctx.fillStyle = "lightgray";
            free.forEach(p => {
                ctx.fillRect(p.x * 20, p.y * 20, 2, 2);
            });

            // Draw pose (red circle)
            ctx.fillStyle = "red";
            ctx.beginPath();
            ctx.arc(data.pose.x * 20, data.pose.y * 20, 5, 0, 2 * Math.PI);
            ctx.fill();
        });

        return () => {
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [data]);

    return <canvas ref={canvasRef} width={800} height={600} className='border' />;
}

export default SlamComp;