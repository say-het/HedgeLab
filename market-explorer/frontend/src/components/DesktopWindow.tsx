import { motion } from "framer-motion";
import { X, Maximize2, Minus, Minimize2 } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

interface DesktopWindowProps {
    id: string;
    title: string;
    icon?: ReactNode;
    children: ReactNode;
    isActive: boolean;
    onClose: () => void;
    onFocus: () => void;
    width?: number;
    height?: number;
    defaultX?: number;
    defaultY?: number;
}

export function DesktopWindow({
    title,
    icon,
    children,
    isActive,
    onClose,
    onFocus,
    width = 800,
    height = 600,
    defaultX = 100,
    defaultY = 100
}: DesktopWindowProps) {
    const [isMinimized, setIsMinimized] = useState(false);
    const [isMaximized, setIsMaximized] = useState(false);

    return (
        <motion.div
            drag={!isMaximized}
            dragMomentum={false}
            onPointerDown={onFocus}
            initial={{ opacity: 0, scale: 0.95, y: defaultY + 20, width, height }}
            animate={{ 
                opacity: 1, 
                scale: 1, 
                x: isMaximized ? 0 : defaultX, 
                y: isMaximized ? 0 : defaultY,
                width: isMaximized ? '100vw' : width,
                height: isMinimized ? 52 : (isMaximized ? 'calc(100vh - 80px)' : height)
            }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            exit={{ opacity: 0, scale: 0.95 }}
            style={{
                position: 'absolute',
                background: 'rgba(0, 0, 0, 0.95)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                boxShadow: isActive ? '0 0 0 1px #0ea5e9, 0 30px 80px rgba(0,0,0,0.9)' : '0 20px 40px rgba(0,0,0,0.8)',
                zIndex: isActive ? 100 : 10,
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden'
            }}
        >
            <div 
                className="window-titlebar"
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    background: isActive ? '#020617' : '#0f172a',
                    borderBottom: '1px solid #1e293b',
                    cursor: 'grab',
                    userSelect: 'none'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {icon}
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: isActive ? '#38bdf8' : '#64748b' }}>{title}</span>
                </div>
                
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsMinimized(!isMinimized); if(isMaximized) setIsMaximized(false); }} 
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', padding: 4 }}
                    >
                        <Minus size={15} color={isMinimized ? "#38bdf8" : "#94a3b8"} />
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsMaximized(!isMaximized); setIsMinimized(false); }} 
                        style={{ background: 'transparent', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', padding: 4 }}
                    >
                        {isMaximized ? <Minimize2 size={14} color="#38bdf8" /> : <Maximize2 size={13} />}
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); onClose(); }} 
                        style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', display: 'flex', padding: 4 }}
                    >
                        <X size={16} />
                    </button>
                </div>
            </div>
            
            {!isMinimized && (
                <div className="window-content" onPointerDownCapture={e => e.stopPropagation()} style={{ flex: 1, padding: '16px', overflowY: 'auto' }}>
                    {children}
                </div>
            )}
        </motion.div>
    );
}
