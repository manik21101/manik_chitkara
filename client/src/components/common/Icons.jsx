import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  Bookmark,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Flag,
  Inbox,
  Info,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
  X
} from 'lucide-react';

export const BriefcaseIcon = (props) => <Briefcase {...props} />;
export const BellIcon = (props) => <Bell {...props} />;
export const BookmarkIcon = ({ filled = false, ...props }) => (
  <Bookmark fill={filled ? 'currentColor' : 'none'} {...props} />
);
export const SearchIcon = (props) => <Search {...props} />;
export const MapPinIcon = (props) => <MapPin {...props} />;
export const CalendarIcon = (props) => <CalendarDays {...props} />;
export const BuildingIcon = (props) => <Building2 {...props} />;
export const DashboardIcon = (props) => <LayoutDashboard {...props} />;
export const FileTextIcon = (props) => <FileText {...props} />;
export const UserIcon = (props) => <User {...props} />;
export const UsersIcon = (props) => <Users {...props} />;
export const SettingsIcon = (props) => <Settings {...props} />;
export const ShieldCheckIcon = (props) => <ShieldCheck {...props} />;
export const BarChartIcon = (props) => <BarChart3 {...props} />;
export const FlagIcon = (props) => <Flag {...props} />;
export const SparklesIcon = (props) => <Sparkles {...props} />;
export const CheckCircleIcon = (props) => <CheckCircle2 {...props} />;
export const AlertCircleIcon = (props) => <AlertCircle {...props} />;
export const AlertTriangleIcon = (props) => <AlertTriangle {...props} />;
export const InfoIcon = (props) => <Info {...props} />;
export const ArrowRightIcon = (props) => <ArrowRight {...props} />;
export const InboxIcon = (props) => <Inbox {...props} />;
export const LogOutIcon = (props) => <LogOut {...props} />;
export const ClockIcon = (props) => <Clock {...props} />;
export const MenuIcon = (props) => <Menu {...props} />;
export const PanelLeftCloseIcon = (props) => <PanelLeftClose {...props} />;
export const PanelLeftOpenIcon = (props) => <PanelLeftOpen {...props} />;
export const SlidersIcon = (props) => <SlidersHorizontal {...props} />;
export const CloseIcon = (props) => <X {...props} />;
