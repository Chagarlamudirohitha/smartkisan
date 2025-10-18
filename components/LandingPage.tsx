import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

interface LandingPageProps {
    onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
    const { t } = useTranslation();
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        resizeCanvas();

        // Animation variables
        let animationId: number;
        let time = 0;
        
        // Enhanced cloud system
        const clouds: Array<{
            x: number;
            y: number;
            size: number;
            speed: number;
            opacity: number;
            depth: number;
            originalY: number;
        }> = [];
        
        for (let i = 0; i < 10; i++) {
            clouds.push({
                x: Math.random() * canvas.width * 1.5,
                y: Math.random() * canvas.height * 0.35 + 20,
                size: Math.random() * 100 + 60,
                speed: Math.random() * 0.6 + 0.2,
                opacity: Math.random() * 0.4 + 0.2,
                depth: Math.random() * 0.5 + 0.5,
                originalY: 0
            });
            clouds[i].originalY = clouds[i].y;
        }

        // Realistic grass system - only on ground
        const grassBlades: Array<{
            x: number;
            y: number;
            height: number;
            width: number;
            sway: number;
            swaySpeed: number;
            color: string;
        }> = [];
        
        const fieldStartY = canvas.height * 0.6;
        for (let i = 0; i < 200; i++) {
            const grassY = fieldStartY + Math.random() * (canvas.height * 0.35);
            grassBlades.push({
                x: Math.random() * canvas.width,
                y: grassY,
                height: Math.random() * 15 + 8,
                width: Math.random() * 2 + 1,
                sway: Math.random() * Math.PI * 2,
                swaySpeed: Math.random() * 0.015 + 0.008,
                color: `hsl(${85 + Math.random() * 30}, ${50 + Math.random() * 30}%, ${25 + Math.random() * 15}%)`
            });
        }

        // Tractor system with realistic movement
        const tractor = {
            x: -200,
            y: 0,
            speed: 1.2,
            wheelRotation: 0,
            bounce: 0,
            direction: 1
        };

        // Dust particle system
        const dustParticles: Array<{
            x: number;
            y: number;
            vx: number;
            vy: number;
            size: number;
            life: number;
            maxLife: number;
        }> = [];

        // Birds flying system
        const birds: Array<{
            x: number;
            y: number;
            vx: number;
            vy: number;
            wingPhase: number;
        }> = [];
        
        for (let i = 0; i < 4; i++) {
            birds.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height * 0.25 + 30,
                vx: Math.random() * 1.5 + 0.8,
                vy: Math.sin(Math.random() * Math.PI * 2) * 0.3,
                wingPhase: Math.random() * Math.PI * 2
            });
        }

        const drawCloud = (cloud: typeof clouds[0]) => {
            ctx.save();
            ctx.globalAlpha = cloud.opacity;
            
            const gradient = ctx.createRadialGradient(
                cloud.x, cloud.y, 0,
                cloud.x, cloud.y, cloud.size
            );
            gradient.addColorStop(0, '#ffffff');
            gradient.addColorStop(0.4, '#f8f8ff');
            gradient.addColorStop(0.7, '#e6f3ff');
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            
            ctx.fillStyle = gradient;
            
            // Multiple cloud puffs for realistic shape
            const puffs = [
                {x: 0, y: 0, r: cloud.size * 0.55},
                {x: cloud.size * 0.35, y: -cloud.size * 0.08, r: cloud.size * 0.45},
                {x: -cloud.size * 0.25, y: cloud.size * 0.08, r: cloud.size * 0.4},
                {x: cloud.size * 0.08, y: -cloud.size * 0.25, r: cloud.size * 0.3},
                {x: -cloud.size * 0.08, y: cloud.size * 0.15, r: cloud.size * 0.35}
            ];
            
            puffs.forEach(puff => {
                ctx.beginPath();
                ctx.arc(cloud.x + puff.x, cloud.y + puff.y, puff.r, 0, Math.PI * 2);
                ctx.fill();
            });
            
            ctx.restore();
        };

        const drawTractor = () => {
            ctx.save();
            
            const tractorWidth = 85;
            const tractorHeight = 42;
            const tractorY = tractor.y + Math.sin(tractor.bounce) * 1.5;
            
            // Ground shadow only
            ctx.save();
            ctx.globalAlpha = 0.25;
            ctx.fillStyle = '#1a3d1a';
            ctx.ellipse(tractor.x + tractorWidth/2, tractor.y + tractorHeight + 8, 
                       tractorWidth * 0.7, 12, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            
            // Main body with realistic gradient
            const bodyGradient = ctx.createLinearGradient(
                tractor.x, tractorY - tractorHeight/2,
                tractor.x, tractorY + tractorHeight/2
            );
            bodyGradient.addColorStop(0, '#5ba0f2');
            bodyGradient.addColorStop(0.3, '#4a90e2');
            bodyGradient.addColorStop(0.7, '#357abd');
            bodyGradient.addColorStop(1, '#2c5aa0');
            
            ctx.fillStyle = bodyGradient;
            ctx.fillRect(tractor.x, tractorY - tractorHeight/2, tractorWidth * 0.72, tractorHeight);
            
            // Body outline
            ctx.strokeStyle = '#1e4a8c';
            ctx.lineWidth = 2;
            ctx.strokeRect(tractor.x, tractorY - tractorHeight/2, tractorWidth * 0.72, tractorHeight);
            
            // Cabin
            const cabinGradient = ctx.createLinearGradient(
                tractor.x, tractorY - tractorHeight,
                tractor.x, tractorY - tractorHeight/2
            );
            cabinGradient.addColorStop(0, '#6db0ff');
            cabinGradient.addColorStop(1, '#5ba0f2');
            
            ctx.fillStyle = cabinGradient;
            ctx.fillRect(tractor.x + tractorWidth * 0.18, tractorY - tractorHeight * 0.95, 
                        tractorWidth * 0.38, tractorHeight * 0.65);
            
            // Cabin outline
            ctx.strokeStyle = '#2c5aa0';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(tractor.x + tractorWidth * 0.18, tractorY - tractorHeight * 0.95, 
                          tractorWidth * 0.38, tractorHeight * 0.65);
            
            // Cabin windows with reflection
            ctx.fillStyle = 'rgba(135, 206, 250, 0.8)';
            ctx.fillRect(tractor.x + tractorWidth * 0.2, tractorY - tractorHeight * 0.88, 
                        tractorWidth * 0.11, tractorHeight * 0.22);
            ctx.fillRect(tractor.x + tractorWidth * 0.33, tractorY - tractorHeight * 0.88, 
                        tractorWidth * 0.2, tractorHeight * 0.22);
            
            // Window frames
            ctx.strokeStyle = '#2c5aa0';
            ctx.lineWidth = 1;
            ctx.strokeRect(tractor.x + tractorWidth * 0.2, tractorY - tractorHeight * 0.88, 
                          tractorWidth * 0.11, tractorHeight * 0.22);
            ctx.strokeRect(tractor.x + tractorWidth * 0.33, tractorY - tractorHeight * 0.88, 
                          tractorWidth * 0.2, tractorHeight * 0.22);
            
            // Back wheel (larger) - more realistic
            ctx.save();
            ctx.translate(tractor.x + tractorWidth * 0.22, tractorY + tractorHeight * 0.32);
            ctx.rotate(tractor.wheelRotation);
            
            // Tire
            ctx.fillStyle = '#2a2a2a';
            ctx.beginPath();
            ctx.arc(0, 0, 26, 0, Math.PI * 2);
            ctx.fill();
            
            // Tire sidewall
            ctx.strokeStyle = '#1a1a1a';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(0, 0, 23, 0, Math.PI * 2);
            ctx.stroke();
            
            // Tire tread pattern
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            for (let i = 0; i < 12; i++) {
                const angle = (i * Math.PI * 2) / 12;
                ctx.beginPath();
                ctx.moveTo(Math.cos(angle) * 20, Math.sin(angle) * 20);
                ctx.lineTo(Math.cos(angle) * 24, Math.sin(angle) * 24);
                ctx.stroke();
            }
            
            // Rim
            ctx.fillStyle = '#555';
            ctx.beginPath();
            ctx.arc(0, 0, 12, 0, Math.PI * 2);
            ctx.fill();
            
            // Rim spokes
            ctx.strokeStyle = '#777';
            ctx.lineWidth = 2;
            for (let i = 0; i < 6; i++) {
                const angle = (i * Math.PI) / 3;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(angle) * 10, Math.sin(angle) * 10);
                ctx.stroke();
            }
            
            ctx.restore();
            
            // Front wheel (smaller) - more realistic
            ctx.save();
            ctx.translate(tractor.x + tractorWidth * 0.78, tractorY + tractorHeight * 0.28);
            ctx.rotate(tractor.wheelRotation * 1.15);
            
            ctx.fillStyle = '#2a2a2a';
            ctx.beginPath();
            ctx.arc(0, 0, 19, 0, Math.PI * 2);
            ctx.fill();
            
            // Tire sidewall
            ctx.strokeStyle = '#1a1a1a';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 17, 0, Math.PI * 2);
            ctx.stroke();
            
            // Tire tread
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < 8; i++) {
                const angle = (i * Math.PI * 2) / 8;
                ctx.beginPath();
                ctx.moveTo(Math.cos(angle) * 15, Math.sin(angle) * 15);
                ctx.lineTo(Math.cos(angle) * 18, Math.sin(angle) * 18);
                ctx.stroke();
            }
            
            ctx.fillStyle = '#555';
            ctx.beginPath();
            ctx.arc(0, 0, 8, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
            
            // Exhaust pipe and occasional smoke
            ctx.fillStyle = '#333';
            ctx.fillRect(tractor.x - 5, tractorY - tractorHeight * 0.6, 8, tractorHeight * 0.2);
            
            if (Math.random() < 0.2) {
                ctx.save();
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = '#666';
                for (let i = 0; i < 3; i++) {
                    const smokeX = tractor.x - 12 - i * 18;
                    const smokeY = tractorY - tractorHeight * 0.8 - i * 6;
                    ctx.beginPath();
                    ctx.arc(smokeX + Math.random() * 8, smokeY + Math.random() * 8, 
                           2 + Math.random() * 3, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.restore();
            }
            
            ctx.restore();
        };

        const drawRealisticGrass = () => {
            grassBlades.forEach(blade => {
                blade.sway += blade.swaySpeed;
                const swayAmount = Math.sin(blade.sway + time * 0.5) * 2.5;
                const windEffect = Math.sin(time * 0.3 + blade.x * 0.01) * 1.2;
                
                ctx.save();
                ctx.strokeStyle = blade.color;
                ctx.lineWidth = blade.width;
                ctx.lineCap = 'round';
                
                // Draw grass blade with natural curve
                ctx.beginPath();
                ctx.moveTo(blade.x, blade.y);
                
                // Control points for natural grass curve
                const midX = blade.x + (swayAmount + windEffect) * 0.5;
                const midY = blade.y - blade.height * 0.4;
                const topX = blade.x + swayAmount + windEffect;
                const topY = blade.y - blade.height;
                
                ctx.quadraticCurveTo(midX, midY, topX, topY);
                ctx.stroke();
                
                // Add subtle thickness variation
                if (blade.width > 1.5) {
                    ctx.globalAlpha = 0.3;
                    ctx.lineWidth = blade.width * 0.6;
                    ctx.beginPath();
                    ctx.moveTo(blade.x, blade.y);
                    ctx.quadraticCurveTo(midX, midY, topX, topY);
                    ctx.stroke();
                }
                
                ctx.restore();
            });
        };

        const drawBirds = () => {
            birds.forEach(bird => {
                ctx.save();
                ctx.translate(bird.x, bird.y);
                
                const angle = Math.atan2(bird.vy, bird.vx);
                ctx.rotate(angle);
                
                ctx.strokeStyle = '#444';
                ctx.lineWidth = 2;
                ctx.lineCap = 'round';
                
                // Wing animation
                const wingAngle = Math.sin(bird.wingPhase) * 0.6;
                
                // Body
                ctx.beginPath();
                ctx.moveTo(-2, 0);
                ctx.lineTo(8, 0);
                ctx.stroke();
                
                // Wings
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-6 + Math.cos(wingAngle) * 2, -5 + Math.sin(wingAngle) * 3);
                ctx.stroke();
                
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(-6 + Math.cos(wingAngle) * 2, 5 - Math.sin(wingAngle) * 3);
                ctx.stroke();
                
                ctx.restore();
            });
        };

        const updateDustParticles = () => {
            // Add new dust particles behind tractor wheels
            if (Math.random() < 0.25) {
                dustParticles.push({
                    x: tractor.x + 15 + Math.random() * 20,
                    y: tractor.y + 20 + Math.random() * 8,
                    vx: -Math.random() * 2 - 0.5,
                    vy: -Math.random() * 1.5 - 0.3,
                    size: Math.random() * 3 + 1.5,
                    life: 0,
                    maxLife: 45 + Math.random() * 30
                });
            }
            
            // Update existing particles
            for (let i = dustParticles.length - 1; i >= 0; i--) {
                const particle = dustParticles[i];
                particle.x += particle.vx;
                particle.y += particle.vy;
                particle.vy += 0.08; // gravity
                particle.vx *= 0.98; // air resistance
                particle.life++;
                
                if (particle.life > particle.maxLife) {
                    dustParticles.splice(i, 1);
                    continue;
                }
                
                const alpha = (1 - (particle.life / particle.maxLife)) * 0.5;
                ctx.save();
                ctx.globalAlpha = alpha;
                ctx.fillStyle = '#c4a484';
                ctx.beginPath();
                ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        };

        const animate = () => {
            time += 0.016; // ~60fps
            
            // Clear canvas with enhanced sky gradient
            const skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
            skyGradient.addColorStop(0, '#87ceeb');
            skyGradient.addColorStop(0.25, '#a4d4ed');
            skyGradient.addColorStop(0.5, '#b8e6b8');
            skyGradient.addColorStop(0.75, '#9dd99d');
            skyGradient.addColorStop(1, '#7cbf7c');
            
            ctx.fillStyle = skyGradient;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw and animate clouds
            clouds.forEach((cloud, index) => {
                cloud.x += cloud.speed * cloud.depth;
                cloud.y = cloud.originalY + Math.sin(time * 0.4 + index * 0.8) * 6;
                
                if (cloud.x > canvas.width + cloud.size) {
                    cloud.x = -cloud.size;
                }
                
                drawCloud(cloud);
            });
            
            // Draw field base with better gradient
            const fieldGradient = ctx.createLinearGradient(0, canvas.height * 0.6, 0, canvas.height);
            fieldGradient.addColorStop(0, '#4a7c59');
            fieldGradient.addColorStop(0.4, '#3f6b4f');
            fieldGradient.addColorStop(0.8, '#345a42');
            fieldGradient.addColorStop(1, '#2a4835');
            
            ctx.fillStyle = fieldGradient;
            ctx.fillRect(0, canvas.height * 0.6, canvas.width, canvas.height * 0.4);
            
            // Draw field furrows with better perspective
            ctx.strokeStyle = '#2f5c3f';
            ctx.lineWidth = 1.5;
            for (let i = 0; i < 30; i++) {
                const startX = (canvas.width / 29) * i;
                const endX = canvas.width * 0.5 + (startX - canvas.width * 0.5) * 0.3;
                const wave = Math.sin(time * 1.5 + i * 0.2) * 1.5;
                
                ctx.beginPath();
                ctx.moveTo(startX, canvas.height * 0.6);
                ctx.quadraticCurveTo(
                    startX + wave, canvas.height * 0.8,
                    endX, canvas.height
                );
                ctx.stroke();
            }
            
            // Draw realistic grass
            drawRealisticGrass();
            
            // Update tractor physics
            tractor.x += tractor.speed;
            tractor.wheelRotation += tractor.speed * 0.04;
            tractor.bounce += 0.12;
            
            // Tractor follows subtle field contour
            const fieldHeight = canvas.height * 0.71;
            const terrainVariation = Math.sin(tractor.x * 0.008) * 5;
            tractor.y = fieldHeight + terrainVariation;
            
            // Reset tractor position
            if (tractor.x > canvas.width + 120) {
                tractor.x = -200;
                tractor.bounce = 0;
            }
            
            // Draw tractor
            drawTractor();
            
            // Update and draw dust particles
            updateDustParticles();
            
            // Update and draw birds
            birds.forEach(bird => {
                bird.x += bird.vx;
                bird.y += bird.vy + Math.sin(time * 0.8 + bird.x * 0.005) * 0.2;
                bird.wingPhase += 0.35;
                
                if (bird.x > canvas.width + 60) {
                    bird.x = -60;
                    bird.y = Math.random() * canvas.height * 0.25 + 30;
                }
            });
            
            drawBirds();
            
            animationId = requestAnimationFrame(animate);
        };

        animate();

        const handleResize = () => {
            resizeCanvas();
        };

        window.addEventListener('resize', handleResize);

        return () => {
            cancelAnimationFrame(animationId);
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const css = `
        .fade-in-slow {
            animation: fadeInSlow 2.5s ease-in-out forwards;
        }
        
        .slide-up {
            animation: slideUp 1.2s ease-out forwards;
        }
        
        .float {
            animation: float 4s ease-in-out infinite;
        }
        
        .pulse-glow {
            animation: pulseGlow 2.5s ease-in-out infinite alternate;
        }
        
        @keyframes fadeInSlow {
            from {
                opacity: 0;
                transform: translateY(40px) scale(0.95);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        @keyframes slideUp {
            from {
                opacity: 0;
                transform: translateY(60px) scale(0.9);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }
        
        @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            33% { transform: translateY(-6px) rotate(0.5deg); }
            66% { transform: translateY(-3px) rotate(-0.5deg); }
        }
        
        @keyframes pulseGlow {
            from {
                text-shadow: 0 0 20px rgba(255, 255, 255, 0.7), 
                             0 0 40px rgba(255, 255, 255, 0.5),
                             0 2px 10px rgba(0, 0, 0, 0.8);
            }
            to {
                text-shadow: 0 0 35px rgba(255, 255, 255, 0.9), 
                             0 0 70px rgba(255, 255, 255, 0.7),
                             0 2px 15px rgba(0, 0, 0, 0.9);
            }
        }
        
        .text-glow {
            text-shadow: 0 0 20px rgba(255, 255, 255, 0.7), 
                         0 0 40px rgba(255, 255, 255, 0.5),
                         0 2px 10px rgba(0, 0, 0, 0.8);
        }
        
        .backdrop-blur-subtle {
            backdrop-filter: blur(2px);
            background: rgba(255, 255, 255, 0.12);
        }
    `;


    return (
        <div className="relative h-screen w-screen overflow-hidden">
            <style>{css}</style>
            
            {/* Enhanced Realistic Animated Canvas Background */}
            <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full z-0"
            />

            {/* Content Overlay with Clean Design */}
            <div className="relative z-20 flex flex-col items-center justify-center h-full text-white text-center p-4">
                <div className="fade-in-slow backdrop-blur-subtle rounded-3xl p-8 border border-white border-opacity-25">
                    <h1 className="text-6xl md:text-8xl font-bold mb-6 pulse-glow">
                        <span className="text-blue-500 drop-shadow-2xl">{t('landing.title')}</span>
                    </h1>
                    <p className="text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed text-white font-medium text-glow">
                        {t('landing.subtitle')}
                    </p>
                </div>
                
                <button
                    onClick={onStart}
                    className="slide-up float mt-10 px-10 py-5 bg-gradient-to-r from-green-600 to-green-700 text-white font-bold text-xl rounded-full shadow-2xl
                               hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-4 focus:ring-green-300
                               transition-all duration-300 ease-in-out transform hover:scale-105
                               border-2 border-green-400 hover:border-green-300"
                    style={{ animationDelay: '1.5s' }}
                >
                    🚜 {t('landing.button')}
                </button>
            </div>
        </div>
    );
};
