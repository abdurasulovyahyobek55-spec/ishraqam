import React from 'react';
import {
  Briefcase,
  Building2,
  GraduationCap,
  HeartPulse,
  Landmark,
  Shield,
  Users,
  Wrench,
} from 'lucide-react';

const ICON_MAP = {
  Building2,
  Users,
  GraduationCap,
  HeartPulse,
  Wrench,
  Landmark,
  Shield,
  Briefcase,
};

export function CategoryIcon({ name, className = 'w-4 h-4' }) {
  const Icon = ICON_MAP[name] || Building2;
  return <Icon className={className} />;
}
