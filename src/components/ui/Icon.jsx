import {
  Home, CalendarDays, BarChart3, Trophy, Settings, Flag, Target, Medal, Crown, Star, Shield, Flame, Layers, Zap, Gauge,
  Brain, Hand, Compass, Rocket, Calendar, Sparkles, Infinity as InfinityIcon, Clock, Info, Check, CircleAlert, X, Play,
  RotateCcw, Pause, Lightbulb, Bomb, Timer, Share2, Trash2, Download, Upload, ChevronRight, ChevronDown, ChevronLeft,
  Plus, Minus, History, Copy, Volume2, Palette, HelpCircle, Smartphone, Lock
} from 'lucide-react';

const MAP = {
  Home, CalendarDays, BarChart3, Trophy, Settings, Flag, Target, Medal, Crown, Star, Shield, Flame, Layers, Zap, Gauge,
  Brain, Hand, Compass, Rocket, Calendar, Sparkles, Infinity: InfinityIcon, Clock, Info, Check, Alert: CircleAlert, X, Play,
  RotateCcw, Pause, Lightbulb, Bomb, Timer, Share2, Trash2, Download, Upload, ChevronRight, ChevronDown, ChevronLeft,
  Plus, Minus, History, Copy, Volume2, Palette, HelpCircle, Smartphone, Lock
};

export default function Icon({ name, size = 20, strokeWidth = 2, className, ...rest }) {
  const C = MAP[name] || Star;
  return <C size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" {...rest} />;
}
