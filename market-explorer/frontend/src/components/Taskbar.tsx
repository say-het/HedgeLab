import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface TaskbarIcon {
    id: string;
    label: string;
    icon: ReactNode;
}

interface TaskbarProps {
    icons: TaskbarIcon[];
    activeWindows: string[];
    onIconClick: (id: string) => void;
}

export function Taskbar({ icons, activeWindows, onIconClick }: TaskbarProps) {
    return (
        <div style={{
            position: 'fixed',
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(5, 11, 20, 0.65)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(148,163,184,0.18)',
            borderRadius: '24px',
            padding: '12px 24px',
            display: 'flex',
            gap: '24px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)',
            zIndex: 1000
        }}>
            {icons.map((item) => {
                const isActive = activeWindows.includes(item.id);
                return (
                    <motion.div
                        key={item.id}
                        whileHover={{ y: -8, scale: 1.15 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onIconClick(item.id)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            position: 'relative'
                        }}
                    >
                        <div style={{
                            width: '48px',
                            height: '48px',
                            borderRadius: '14px',
                            background: isActive ? 'linear-gradient(135deg, rgba(14,165,233,0.3), rgba(168,85,247,0.3))' : 'rgba(255,255,255,0.05)',
                            border: isActive ? '1px solid rgba(125,211,252,0.5)' : '1px solid rgba(255,255,255,0.1)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: isActive ? '#fff' : '#94a3b8',
                            boxShadow: isActive ? '0 10px 20px rgba(14,165,233,0.2)' : 'none',
                            transition: 'all 0.2s ease'
                        }}>
                            {item.icon}
                        </div>
                        {isActive && (
                            <div style={{
                                position: 'absolute',
                                bottom: '-8px',
                                width: '4px',
                                height: '4px',
                                borderRadius: '50%',
                                background: '#38bdf8',
                                boxShadow: '0 0 8px #38bdf8'
                            }} />
                        )}
                    </motion.div>
                );
            })}
        </div>
    );
}
