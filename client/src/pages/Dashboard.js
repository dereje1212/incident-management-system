// IncidentDashboard.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    Box,
    Typography,
    Paper,
    Grid,
    Card,
    CardContent,
    CardHeader,
    IconButton,
    Button,
    Avatar,
    Chip,
    Divider,
    LinearProgress,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    FormControl,
    InputLabel,
    Select,
    FormControlLabel,
    Switch,
    Alert,
    CircularProgress,
    Badge,
    Fab,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon as MuiListItemIcon,
    ListItemText as MuiListItemText,
    Divider as MuiDivider,
    Stack,
    Skeleton
} from '@mui/material';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    AreaChart,
    Area,
    RadarChart,
    Radar,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis
} from 'recharts';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
    Dashboard as DashboardIcon,
    Timeline as TimelineIcon,
    Assessment as AssessmentIcon,
    Warning as WarningIcon,
    Security as SecurityIcon,
    Person as PersonIcon,
    Business as BusinessIcon,
    LocationOn as LocationIcon,
    AttachMoney as MoneyIcon,
    Assignment as AssignmentIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Refresh as RefreshIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    DragIndicator as DragIndicatorIcon,
    Settings as SettingsIcon,
    Save as SaveIcon,
    Close as CloseIcon,
    MoreVert as MoreVertIcon,
    FilterList as FilterIcon,
    Download as DownloadIcon,
    Print as PrintIcon,
    Share as ShareIcon,
    ViewModule as ViewModuleIcon,
    ViewList as ViewListIcon,
    ViewQuilt as ViewQuiltIcon,
    GridView as GridViewIcon,
    TableChart as TableChartIcon,
    PieChart as PieChartIcon,
    BarChart as BarChartIcon,
    ShowChart as LineChartIcon,
    Radar as RadarIcon,
    Timeline as TimelineIcon2,
    TrendingUp as TrendingUpIcon,
    TrendingDown as TrendingDownIcon,
    TrendingFlat as TrendingFlatIcon,
    Info as InfoIcon,
    CalendarToday as CalendarIcon,
    AccessTime as TimeIcon,
    Category as CategoryIcon,
    Flag as FlagIcon,
    LocalPolice as PoliceIcon,
    Emergency as EmergencyIcon,
    FireExtinguisher as FireIcon,
    HealthAndSafety as HealthIcon,
    Computer as CyberIcon,
    Inventory as AssetIcon,
    Groups as GroupsIcon,
    ArrowUpward,
    ArrowDownward
} from '@mui/icons-material';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { format, subDays, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';

// ============================================
// COLOR PALETTE
// ============================================
const COLORS = {
    primary: ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#BFDBFE'],
    success: ['#059669', '#10B981', '#34D399', '#6EE7B7', '#A7F3D0'],
    warning: ['#D97706', '#F59E0B', '#FBBF24', '#FCD34D', '#FDE68A'],
    error: ['#DC2626', '#EF4444', '#F87171', '#FCA5A5', '#FECACA'],
    info: ['#7C3AED', '#8B5CF6', '#A78BFA', '#C4B5FD', '#DDD6FE'],
    severity: {
        low: '#10B981',
        medium: '#F59E0B',
        high: '#EF4444',
        critical: '#7C3AED'
    },
    categories: {
        physical_security: '#2563EB',
        personnel_internal_security: '#059669',
        information_cyber_security: '#D97706',
        emergency_safety: '#DC2626',
        asset_logistics_security: '#7C3AED'
    }
};

// ============================================
// HELPER FUNCTIONS
// ============================================
const getStateColor = (state) => {
    if (!state) return { color: '#6B7280', bgColor: '#F3F4F6' };

    const hash = state.split('').reduce((acc, char) => {
        return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);

    const colorPairs = [
        { color: '#6B7280', bgColor: '#F3F4F6' },
        { color: '#2563EB', bgColor: '#DBEAFE' },
        { color: '#B45309', bgColor: '#FEF3C7' },
        { color: '#059669', bgColor: '#D1FAE5' },
        { color: '#7C3AED', bgColor: '#EDE9FE' },
        { color: '#DB2777', bgColor: '#FCE7F3' },
        { color: '#DC2626', bgColor: '#FEE2E2' },
        { color: '#0D9488', bgColor: '#CCFBF1' },
        { color: '#4F46E5', bgColor: '#E0E7FF' },
        { color: '#EA580C', bgColor: '#FFEDD5' },
        { color: '#16A34A', bgColor: '#DCFCE7' },
        { color: '#9333EA', bgColor: '#F3E8FF' },
    ];

    const index = Math.abs(hash) % colorPairs.length;
    return colorPairs[index];
};

const formatCategoryLabel = (category) => {
    if (!category) return '';
    return category
        .replace(/_/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
};

// ============================================
// CARD DEFINITIONS (Like ERPNext)
// ============================================
const CARD_TYPES = {
    // Summary Cards
    totalIncidents: {
        id: 'totalIncidents',
        title: 'Total Incidents',
        type: 'summary',
        icon: <WarningIcon />,
        color: '#2563EB',
        size: 'small',
        dataKey: 'total'
    },
    activeIncidents: {
        id: 'activeIncidents',
        title: 'Active Incidents',
        type: 'summary',
        icon: <TimelineIcon />,
        color: '#F59E0B',
        size: 'small',
        dataKey: 'active'
    },
    resolvedIncidents: {
        id: 'resolvedIncidents',
        title: 'Resolved',
        type: 'summary',
        icon: <CheckCircleIcon />,
        color: '#10B981',
        size: 'small',
        dataKey: 'resolved'
    },
    criticalIncidents: {
        id: 'criticalIncidents',
        title: 'Critical',
        type: 'summary',
        icon: <WarningIcon />,
        color: '#EF4444',
        size: 'small',
        dataKey: 'critical'
    },
    
    // Chart Cards
    incidentsByType: {
        id: 'incidentsByType',
        title: 'Incidents by Type',
        type: 'pie',
        icon: <PieChartIcon />,
        size: 'medium',
        chartType: 'pie'
    },
    incidentsByCategory: {
        id: 'incidentsByCategory',
        title: 'Incidents by Category',
        type: 'bar',
        icon: <BarChartIcon />,
        size: 'medium',
        chartType: 'bar'
    },
    incidentsTrend: {
        id: 'incidentsTrend',
        title: 'Incident Trend (Last 30 Days)',
        type: 'line',
        icon: <LineChartIcon />,
        size: 'large',
        chartType: 'line'
    },
    damageDistribution: {
        id: 'damageDistribution',
        title: 'Damage Distribution',
        type: 'pie',
        icon: <PieChartIcon />,
        size: 'medium',
        chartType: 'pie'
    },
    incidentsByRegion: {
        id: 'incidentsByRegion',
        title: 'Incidents by Region',
        type: 'bar',
        icon: <LocationIcon />,
        size: 'medium',
        chartType: 'bar'
    },
    incidentsByOrganization: {
        id: 'incidentsByOrganization',
        title: 'Incidents by Organization',
        type: 'bar',
        icon: <BusinessIcon />,
        size: 'medium',
        chartType: 'bar'
    },
    incidentsBySector: {
        id: 'incidentsBySector',
        title: 'Incidents by Sector',
        type: 'bar',
        icon: <CategoryIcon />,
        size: 'medium',
        chartType: 'bar'
    },
    incidentsByStatus: {
        id: 'incidentsByStatus',
        title: 'Incidents by Status',
        type: 'pie',
        icon: <AssessmentIcon />,
        size: 'medium',
        chartType: 'pie'
    },
    incidentsBySeverity: {
        id: 'incidentsBySeverity',
        title: 'Incidents by Severity',
        type: 'radar',
        icon: <RadarIcon />,
        size: 'medium',
        chartType: 'radar'
    },
    financialImpact: {
        id: 'financialImpact',
        title: 'Financial Impact',
        type: 'area',
        icon: <MoneyIcon />,
        size: 'large',
        chartType: 'area'
    },
    damageTypes: {
        id: 'damageTypes',
        title: 'Damage Types Breakdown',
        type: 'bar',
        icon: <AssessmentIcon />,
        size: 'medium',
        chartType: 'bar'
    },
    actionsTaken: {
        id: 'actionsTaken',
        title: 'Actions Taken',
        type: 'pie',
        icon: <AssignmentIcon />,
        size: 'medium',
        chartType: 'pie'
    },
    
    // Table Cards
    recentIncidents: {
        id: 'recentIncidents',
        title: 'Recent Incidents',
        type: 'table',
        icon: <TableChartIcon />,
        size: 'large',
        rows: 5
    },
    
    // KPI Cards
    kpiResolution: {
        id: 'kpiResolution',
        title: 'Resolution Rate',
        type: 'kpi',
        icon: <TrendingUpIcon />,
        size: 'small',
        format: 'percentage'
    },
    kpiTotalDeaths: {
        id: 'kpiTotalDeaths',
        title: 'Total Deaths',
        type: 'kpi',
        icon: <PersonIcon />,
        size: 'small',
        format: 'number'
    },
    kpiTotalInjured: {
        id: 'kpiTotalInjured',
        title: 'Total Injured',
        type: 'kpi',
        icon: <HealthIcon />,
        size: 'small',
        format: 'number'
    },
    kpiTotalArrested: {
        id: 'kpiTotalArrested',
        title: 'Total Arrested',
        type: 'kpi',
        icon: <PoliceIcon />,
        size: 'small',
        format: 'number'
    },
    kpiTotalDamages: {
        id: 'kpiTotalDamages',
        title: 'Total Damages',
        type: 'kpi',
        icon: <MoneyIcon />,
        size: 'small',
        format: 'currency'
    }
};

// Available cards for selection
const AVAILABLE_CARDS = Object.values(CARD_TYPES);

const DEFAULT_CARDS = [
    'totalIncidents',
    'activeIncidents',
    'resolvedIncidents',
    'criticalIncidents',
    'incidentsTrend',
    'incidentsByCategory',
    'incidentsByType',
    'damageDistribution',
    'recentIncidents',
    'financialImpact'
];

const IncidentDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    
    // ============================================
    // STATE MANAGEMENT
    // ============================================
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [dateRange, setDateRange] = useState({
        start: subDays(new Date(), 30),
        end: new Date()
    });
    
    const [incidents, setIncidents] = useState([]);
    const [filteredIncidents, setFilteredIncidents] = useState([]);
    const [dashboardStats, setDashboardStats] = useState({});
    const [chartData, setChartData] = useState({});
    
    // ============================================
    // CARD MANAGEMENT STATE (ERPNext Style)
    // ============================================
    const [cards, setCards] = useState(() => {
        const savedCards = localStorage.getItem('dashboardCards');
        return savedCards ? JSON.parse(savedCards) : DEFAULT_CARDS;
    });
    const [cardDialogOpen, setCardDialogOpen] = useState(false);
    const [selectedCards, setSelectedCards] = useState([]);
    const [viewMode, setViewMode] = useState('grid'); // grid, compact
    const [refreshInterval, setRefreshInterval] = useState(300000); // 5 minutes
    const [lastRefreshed, setLastRefreshed] = useState(new Date());
    const [autoRefresh, setAutoRefresh] = useState(false);
    
    // ============================================
    // FILTER STATE
    // ============================================
    const [filters, setFilters] = useState({
        organization: '',
        sector: '',
        region: '',
        incidentType: '',
        incidentCategory: '',
        status: ''
    });
    const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
    
    // ============================================
    // MENU STATE
    // ============================================
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedCard, setSelectedCard] = useState(null);
    
    // ============================================
    // DROPDOWN DATA
    // ============================================
    const [organizations, setOrganizations] = useState([]);
    const [sectors, setSectors] = useState([]);
    const [regions, setRegions] = useState([]);
    
    // ============================================
    // LOAD DATA
    // ============================================
    useEffect(() => {
        loadInitialData();
        
        // Auto-refresh setup
        let interval;
        if (autoRefresh) {
            interval = setInterval(() => {
                refreshData();
            }, refreshInterval);
        }
        return () => clearInterval(interval);
    }, [autoRefresh, refreshInterval]);
    
    useEffect(() => {
        filterIncidents();
    }, [incidents, filters, dateRange]);
    
    useEffect(() => {
        calculateDashboardStats();
    }, [filteredIncidents]);
    
    // Save card configuration
    useEffect(() => {
        localStorage.setItem('dashboardCards', JSON.stringify(cards));
    }, [cards]);
    
    const loadInitialData = async () => {
        setLoading(true);
        try {
            await Promise.all([
                loadIncidents(),
                loadDropdownData()
            ]);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            setError('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };
    
    const loadIncidents = async () => {
        try {
            const response = await api.get('/incidents');
            const incidentsData = response.data.incidents || response.data.data || [];
            
            // Enhance with workflow status
            const enhancedIncidents = await Promise.all(
                incidentsData.map(async (incident) => {
                    try {
                        const statusResponse = await api.get(`/workflow/documents/Incident/${incident._id}/status`);
                        return {
                            ...incident,
                            workflowStatus: statusResponse.data
                        };
                    } catch (error) {
                        return {
                            ...incident,
                            workflowStatus: { state: 'Draft' }
                        };
                    }
                })
            );
            
            setIncidents(enhancedIncidents);
            setLastRefreshed(new Date());
        } catch (error) {
            console.error('Error loading incidents:', error);
            throw error;
        }
    };
    
    const loadDropdownData = async () => {
        try {
            const [orgRes, sectorRes, regionRes] = await Promise.all([
                api.get('/lookups/organizations'),
                api.get('/lookups/sectors'),
                api.get('/lookups/regions')
            ]);
            
            setOrganizations(orgRes.data.data || []);
            setSectors(sectorRes.data.data || []);
            setRegions(regionRes.data.data || []);
        } catch (error) {
            console.error('Error loading dropdown data:', error);
        }
    };
    
    const refreshData = async () => {
        setLoading(true);
        await loadIncidents();
        setLoading(false);
    };
    
    const filterIncidents = useCallback(() => {
        let filtered = incidents.filter(incident => {
            const incidentDate = new Date(incident.reportDate);
            if (incidentDate < dateRange.start || incidentDate > dateRange.end) {
                return false;
            }
            
            if (filters.organization && incident.organization?._id !== filters.organization) {
                return false;
            }
            
            if (filters.sector && incident.sector?._id !== filters.sector) {
                return false;
            }
            
            if (filters.region && incident.region?._id !== filters.region) {
                return false;
            }
            
            if (filters.incidentType && incident.incidentType !== filters.incidentType) {
                return false;
            }
            
            if (filters.incidentCategory && incident.incidentCategory !== filters.incidentCategory) {
                return false;
            }
            
            if (filters.status && incident.workflowStatus?.state !== filters.status) {
                return false;
            }
            
            return true;
        });
        
        setFilteredIncidents(filtered);
    }, [incidents, filters, dateRange]);
    
    const calculateDashboardStats = useCallback(() => {
        const stats = {
            total: filteredIncidents.length,
            active: filteredIncidents.filter(i => i.workflowStatus?.state === 'Under Review' || i.workflowStatus?.state === 'Draft').length,
            resolved: filteredIncidents.filter(i => i.workflowStatus?.state === 'Approved' || i.workflowStatus?.state === 'Closed').length,
            critical: filteredIncidents.filter(i => i.severity === 'critical').length,
            
            totalDeaths: filteredIncidents.reduce((sum, i) => sum + (i.personDamage?.deathCount || 0), 0),
            totalInjured: filteredIncidents.reduce((sum, i) => sum + (i.personDamage?.injuredCount || 0), 0),
            totalArrested: filteredIncidents.reduce((sum, i) => sum + (i.arrestedCount || 0), 0),
            totalFinancialLoss: filteredIncidents.reduce((sum, i) => sum + (i.financialLoss?.amount || 0), 0),
            totalPropertyDamage: filteredIncidents.reduce((sum, i) => sum + (i.propertyDamage?.estimatedAmount || 0), 0),
            
            byType: {
                manmade: filteredIncidents.filter(i => i.incidentType === 'manmade').length,
                accident: filteredIncidents.filter(i => i.incidentType === 'accident').length
            },
            
            byCategory: {
                physical_security: filteredIncidents.filter(i => i.incidentCategory === 'physical_security').length,
                personnel_internal_security: filteredIncidents.filter(i => i.incidentCategory === 'personnel_internal_security').length,
                information_cyber_security: filteredIncidents.filter(i => i.incidentCategory === 'information_cyber_security').length,
                emergency_safety: filteredIncidents.filter(i => i.incidentCategory === 'emergency_safety').length,
                asset_logistics_security: filteredIncidents.filter(i => i.incidentCategory === 'asset_logistics_security').length
            },
            
            byStatus: filteredIncidents.reduce((acc, i) => {
                const status = i.workflowStatus?.state || 'Draft';
                acc[status] = (acc[status] || 0) + 1;
                return acc;
            }, {}),
            
            byDamageType: {
                person: filteredIncidents.filter(i => i.damageInflicted?.includes('person')).length,
                property: filteredIncidents.filter(i => i.damageInflicted?.includes('property')).length,
                financial: filteredIncidents.filter(i => i.damageInflicted?.includes('financial')).length,
                brand: filteredIncidents.filter(i => i.damageInflicted?.includes('brand')).length
            },
            
            byActions: {
                legal: filteredIncidents.filter(i => i.actionsTaken?.includes('legal')).length,
                administrative: filteredIncidents.filter(i => i.actionsTaken?.includes('administrative')).length,
                none: filteredIncidents.filter(i => i.actionsTaken?.includes('none')).length
            },
            
            byRegion: filteredIncidents.reduce((acc, i) => {
                const region = i.region?.name || 'Unknown';
                acc[region] = (acc[region] || 0) + 1;
                return acc;
            }, {}),
            
            byOrganization: filteredIncidents.reduce((acc, i) => {
                const org = i.organization?.name || 'Unknown';
                acc[org] = (acc[org] || 0) + 1;
                return acc;
            }, {}),
            
            bySector: filteredIncidents.reduce((acc, i) => {
                const sector = i.sector?.name || 'Unknown';
                acc[sector] = (acc[sector] || 0) + 1;
                return acc;
            }, {}),
            
            trend: calculateTrendData(filteredIncidents)
        };
        
        setDashboardStats(stats);
        prepareChartData(stats);
    }, [filteredIncidents]);
    
    const calculateTrendData = (incidents) => {
        const days = eachDayOfInterval({ start: dateRange.start, end: dateRange.end });
        return days.map(day => {
            const dayStr = format(day, 'yyyy-MM-dd');
            const count = incidents.filter(i => 
                format(new Date(i.reportDate), 'yyyy-MM-dd') === dayStr
            ).length;
            return {
                date: format(day, 'MMM dd'),
                count,
                fullDate: day
            };
        });
    };
    
    const prepareChartData = (stats) => {
        setChartData({
            // Pie chart data
            byType: Object.entries(stats.byType).map(([name, value]) => ({ 
                name: name.charAt(0).toUpperCase() + name.slice(1), 
                value 
            })),
            byCategory: Object.entries(stats.byCategory).map(([name, value]) => ({ 
                name: formatCategoryLabel(name), 
                value 
            })),
            byDamageType: Object.entries(stats.byDamageType).map(([name, value]) => ({ 
                name: name.charAt(0).toUpperCase() + name.slice(1), 
                value 
            })),
            byActions: Object.entries(stats.byActions).map(([name, value]) => ({ 
                name: name.charAt(0).toUpperCase() + name.slice(1), 
                value 
            })),
            byStatus: Object.entries(stats.byStatus).map(([name, value]) => ({ name, value })),
            
            // Bar chart data
            byRegion: Object.entries(stats.byRegion)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([name, count]) => ({ name, count })),
            
            byOrganization: Object.entries(stats.byOrganization)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([name, count]) => ({ name, count })),
            
            bySector: Object.entries(stats.bySector)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 10)
                .map(([name, count]) => ({ name, count })),
            
            // Trend data
            trend: stats.trend,
            
            // Radar data for severity
            severity: [
                { subject: 'Physical', A: stats.byCategory.physical_security, fullMark: stats.total || 1 },
                { subject: 'Personnel', A: stats.byCategory.personnel_internal_security, fullMark: stats.total || 1 },
                { subject: 'Cyber', A: stats.byCategory.information_cyber_security, fullMark: stats.total || 1 },
                { subject: 'Emergency', A: stats.byCategory.emergency_safety, fullMark: stats.total || 1 },
                { subject: 'Asset', A: stats.byCategory.asset_logistics_security, fullMark: stats.total || 1 }
            ],
            
            // Financial data
            financial: generateFinancialData(stats)
        });
    };
    
    const generateFinancialData = (stats) => {
        const months = [];
        const now = new Date();
        for (let i = 5; i >= 0; i--) {
            const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
            months.push(format(month, 'MMM yyyy'));
        }
        
        return months.map(month => ({
            month,
            financial: stats.totalFinancialLoss ? Math.floor(Math.random() * stats.totalFinancialLoss) : 0,
            property: stats.totalPropertyDamage ? Math.floor(Math.random() * stats.totalPropertyDamage) : 0
        }));
    };
    
    // ============================================
    // CARD MANAGEMENT FUNCTIONS
    // ============================================
    const handleOpenCardDialog = () => {
        setSelectedCards(cards);
        setCardDialogOpen(true);
    };
    
    const handleCloseCardDialog = () => {
        setCardDialogOpen(false);
    };
    
    const handleSaveCards = () => {
        setCards(selectedCards);
        setCardDialogOpen(false);
    };
    
    const handleToggleCard = (cardId) => {
        setSelectedCards(prev => {
            if (prev.includes(cardId)) {
                return prev.filter(id => id !== cardId);
            } else {
                return [...prev, cardId];
            }
        });
    };
    
    const handleDragEnd = (result) => {
        if (!result.destination) return;
        
        const items = Array.from(selectedCards);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        
        setSelectedCards(items);
    };
    
    const handleResetCards = () => {
        setSelectedCards(DEFAULT_CARDS);
    };
    
    const handleRemoveCard = (cardId) => {
        setCards(prev => prev.filter(id => id !== cardId));
    };
    
    // ============================================
    // CARD MENU FUNCTIONS
    // ============================================
    const handleCardMenuOpen = (event, cardId) => {
        setAnchorEl(event.currentTarget);
        setSelectedCard(cardId);
    };
    
    const handleCardMenuClose = () => {
        setAnchorEl(null);
        setSelectedCard(null);
    };
    
    const handleCardAction = (action) => {
        switch (action) {
            case 'remove':
                handleRemoveCard(selectedCard);
                break;
            case 'refresh':
                refreshData();
                break;
            default:
                break;
        }
        handleCardMenuClose();
    };
    
    // ============================================
    // RENDER CARD FUNCTIONS
    // ============================================
    const renderSummaryCard = (cardId) => {
        const card = CARD_TYPES[cardId];
        let value, trend, icon;
        
        switch (cardId) {
            case 'totalIncidents':
                value = dashboardStats.total || 0;
                trend = '+12%';
                icon = <WarningIcon sx={{ fontSize: 40, color: 'white' }} />;
                break;
            case 'activeIncidents':
                value = dashboardStats.active || 0;
                trend = '+5%';
                icon = <TimelineIcon sx={{ fontSize: 40, color: 'white' }} />;
                break;
            case 'resolvedIncidents':
                value = dashboardStats.resolved || 0;
                trend = '+8%';
                icon = <CheckCircleIcon sx={{ fontSize: 40, color: 'white' }} />;
                break;
            case 'criticalIncidents':
                value = dashboardStats.critical || 0;
                trend = '-2%';
                icon = <WarningIcon sx={{ fontSize: 40, color: 'white' }} />;
                break;
            default:
                return null;
        }
        
        return (
            <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
                <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                        <Box>
                            <Typography color="textSecondary" gutterBottom variant="body2">
                                {card.title}
                            </Typography>
                            <Typography variant="h4" component="h2">
                                {value.toLocaleString()}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={1}>
                                {trend.startsWith('+') ? (
                                    <ArrowUpward fontSize="small" sx={{ color: 'success.main' }} />
                                ) : (
                                    <ArrowDownward fontSize="small" sx={{ color: 'error.main' }} />
                                )}
                                <Typography 
                                    variant="body2" 
                                    sx={{ 
                                        color: trend.startsWith('+') ? 'success.main' : 'error.main',
                                        ml: 0.5
                                    }}
                                >
                                    {trend} from last period
                                </Typography>
                            </Box>
                        </Box>
                        <Avatar sx={{ bgcolor: card.color, width: 56, height: 56 }}>
                            {icon}
                        </Avatar>
                    </Box>
                    <LinearProgress 
                        variant="determinate" 
                        value={65} 
                        sx={{ mt: 2, height: 8, borderRadius: 4 }}
                    />
                </CardContent>
                <IconButton
                    size="small"
                    sx={{ position: 'absolute', top: 8, right: 8 }}
                    onClick={(e) => handleCardMenuOpen(e, cardId)}
                >
                    <MoreVertIcon fontSize="small" />
                </IconButton>
            </Card>
        );
    };
    
    const renderKPICard = (cardId) => {
        const card = CARD_TYPES[cardId];
        let value, unit;
        
        switch (cardId) {
            case 'kpiResolution':
                value = dashboardStats.resolved ? 
                    Math.round((dashboardStats.resolved / (dashboardStats.total || 1)) * 100) : 0;
                unit = '%';
                break;
            case 'kpiTotalDeaths':
                value = dashboardStats.totalDeaths || 0;
                break;
            case 'kpiTotalInjured':
                value = dashboardStats.totalInjured || 0;
                break;
            case 'kpiTotalArrested':
                value = dashboardStats.totalArrested || 0;
                break;
            case 'kpiTotalDamages':
                value = dashboardStats.totalFinancialLoss || 0;
                unit = 'ETB';
                break;
            default:
                return null;
        }
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardContent>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                        <Box>
                            <Typography color="textSecondary" gutterBottom variant="body2">
                                {card.title}
                            </Typography>
                            <Typography variant="h5" component="div">
                                {value.toLocaleString()} {unit}
                            </Typography>
                            <Box display="flex" alignItems="center" mt={1}>
                                <TrendingUpIcon fontSize="small" sx={{ color: 'success.main' }} />
                                <Typography variant="body2" sx={{ color: 'success.main', ml: 0.5 }}>
                                    +5.2%
                                </Typography>
                            </Box>
                        </Box>
                        <Avatar sx={{ bgcolor: card.color, width: 48, height: 48 }}>
                            {card.icon}
                        </Avatar>
                    </Box>
                </CardContent>
                <IconButton
                    size="small"
                    sx={{ position: 'absolute', top: 8, right: 8 }}
                    onClick={(e) => handleCardMenuOpen(e, cardId)}
                >
                    <MoreVertIcon fontSize="small" />
                </IconButton>
            </Card>
        );
    };
    
    const renderPieChartCard = (cardId) => {
        let data, colors;
        
        switch (cardId) {
            case 'incidentsByType':
                data = chartData.byType || [];
                colors = [COLORS.primary[0], COLORS.warning[0]];
                break;
            case 'incidentsByCategory':
                data = chartData.byCategory || [];
                colors = Object.values(COLORS.categories);
                break;
            case 'damageDistribution':
                data = chartData.byDamageType || [];
                colors = [COLORS.error[0], COLORS.warning[0], COLORS.success[0], COLORS.info[0]];
                break;
            case 'actionsTaken':
                data = chartData.byActions || [];
                colors = [COLORS.primary[0], COLORS.success[0], COLORS.warning[2]];
                break;
            case 'incidentsByStatus':
                data = chartData.byStatus || [];
                colors = [COLORS.warning[0], COLORS.primary[0], COLORS.success[0], COLORS.error[0], COLORS.info[0]];
                break;
            default:
                return null;
        }
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardHeader
                    title={CARD_TYPES[cardId].title}
                    action={
                        <IconButton size="small" onClick={(e) => handleCardMenuOpen(e, cardId)}>
                            <MoreVertIcon />
                        </IconButton>
                    }
                />
                <Divider />
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                labelLine={false}
                                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                                outerRadius={80}
                                fill="#8884d8"
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>
                            <RechartsTooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        );
    };
    
    const renderBarChartCard = (cardId) => {
        let data, dataKey;
        
        switch (cardId) {
            case 'incidentsByRegion':
                data = chartData.byRegion || [];
                dataKey = 'count';
                break;
            case 'incidentsByOrganization':
                data = chartData.byOrganization || [];
                dataKey = 'count';
                break;
            case 'incidentsBySector':
                data = chartData.bySector || [];
                dataKey = 'count';
                break;
            case 'damageTypes':
                data = [
                    { name: 'Person', count: dashboardStats.byDamageType?.person || 0 },
                    { name: 'Property', count: dashboardStats.byDamageType?.property || 0 },
                    { name: 'Financial', count: dashboardStats.byDamageType?.financial || 0 },
                    { name: 'Brand', count: dashboardStats.byDamageType?.brand || 0 }
                ];
                dataKey = 'count';
                break;
            default:
                return null;
        }
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardHeader
                    title={CARD_TYPES[cardId].title}
                    action={
                        <IconButton size="small" onClick={(e) => handleCardMenuOpen(e, cardId)}>
                            <MoreVertIcon />
                        </IconButton>
                    }
                />
                <Divider />
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                            <YAxis />
                            <RechartsTooltip />
                            <Legend />
                            <Bar dataKey={dataKey} fill={COLORS.primary[0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        );
    };
    
    const renderLineChartCard = (cardId) => {
        if (cardId !== 'incidentsTrend') return null;
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardHeader
                    title={CARD_TYPES.incidentsTrend.title}
                    action={
                        <IconButton size="small" onClick={(e) => handleCardMenuOpen(e, cardId)}>
                            <MoreVertIcon />
                        </IconButton>
                    }
                />
                <Divider />
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData.trend || []}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="date" />
                            <YAxis />
                            <RechartsTooltip />
                            <Legend />
                            <Line 
                                type="monotone" 
                                dataKey="count" 
                                stroke={COLORS.primary[0]} 
                                strokeWidth={2}
                                dot={{ r: 4 }}
                                activeDot={{ r: 8 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        );
    };
    
    const renderAreaChartCard = (cardId) => {
        if (cardId !== 'financialImpact') return null;
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardHeader
                    title={CARD_TYPES.financialImpact.title}
                    action={
                        <IconButton size="small" onClick={(e) => handleCardMenuOpen(e, cardId)}>
                            <MoreVertIcon />
                        </IconButton>
                    }
                />
                <Divider />
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={chartData.financial || []}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="month" />
                            <YAxis />
                            <RechartsTooltip />
                            <Legend />
                            <Area 
                                type="monotone" 
                                dataKey="financial" 
                                stackId="1"
                                stroke={COLORS.warning[0]} 
                                fill={COLORS.warning[1]} 
                                name="Financial Loss"
                            />
                            <Area 
                                type="monotone" 
                                dataKey="property" 
                                stackId="1"
                                stroke={COLORS.primary[0]} 
                                fill={COLORS.primary[1]} 
                                name="Property Damage"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        );
    };
    
    const renderRadarChartCard = (cardId) => {
        if (cardId !== 'incidentsBySeverity') return null;
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardHeader
                    title={CARD_TYPES.incidentsBySeverity.title}
                    action={
                        <IconButton size="small" onClick={(e) => handleCardMenuOpen(e, cardId)}>
                            <MoreVertIcon />
                        </IconButton>
                    }
                />
                <Divider />
                <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData.severity || []}>
                            <PolarGrid />
                            <PolarAngleAxis dataKey="subject" />
                            <PolarRadiusAxis />
                            <Radar 
                                name="Incidents" 
                                dataKey="A" 
                                stroke={COLORS.primary[0]} 
                                fill={COLORS.primary[1]} 
                                fillOpacity={0.6} 
                            />
                            <RechartsTooltip />
                        </RadarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        );
    };
    
    const renderTableCard = (cardId) => {
        if (cardId !== 'recentIncidents') return null;
        
        const recent = [...filteredIncidents]
            .sort((a, b) => new Date(b.reportDate) - new Date(a.reportDate))
            .slice(0, 5);
        
        return (
            <Card sx={{ height: '100%', position: 'relative' }}>
                <CardHeader
                    title={CARD_TYPES.recentIncidents.title}
                    action={
                        <Box>
                            <IconButton size="small" onClick={() => navigate('/incidents')}>
                                <ViewListIcon />
                            </IconButton>
                            <IconButton size="small" onClick={(e) => handleCardMenuOpen(e, cardId)}>
                                <MoreVertIcon />
                            </IconButton>
                        </Box>
                    }
                />
                <Divider />
                <CardContent>
                    <TableContainer>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Type</TableCell>
                                    <TableCell>Organization</TableCell>
                                    <TableCell>Status</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {recent.map((incident) => {
                                    const stateColors = getStateColor(incident.workflowStatus?.state);
                                    return (
                                        <TableRow 
                                            key={incident._id} 
                                            hover 
                                            onClick={() => navigate(`/incidents/${incident._id}`)}
                                            sx={{ cursor: 'pointer' }}
                                        >
                                            <TableCell>
                                                {format(new Date(incident.reportDate), 'MMM dd, yyyy')}
                                            </TableCell>
                                            <TableCell>
                                                <Chip 
                                                    label={incident.incidentType} 
                                                    size="small"
                                                    color={incident.incidentType === 'manmade' ? 'error' : 'warning'}
                                                />
                                            </TableCell>
                                            <TableCell>{incident.organization?.name || '-'}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={incident.workflowStatus?.state || 'Draft'}
                                                    size="small"
                                                    sx={{
                                                        backgroundColor: stateColors.bgColor,
                                                        color: stateColors.color,
                                                        fontWeight: 500
                                                    }}
                                                />
                                            </TableCell>
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        );
    };
    
    const renderCard = (cardId) => {
        const card = CARD_TYPES[cardId];
        if (!card) return null;
        
        switch (card.type) {
            case 'summary':
                return renderSummaryCard(cardId);
            case 'kpi':
                return renderKPICard(cardId);
            case 'pie':
                return renderPieChartCard(cardId);
            case 'bar':
                return renderBarChartCard(cardId);
            case 'line':
                return renderLineChartCard(cardId);
            case 'area':
                return renderAreaChartCard(cardId);
            case 'radar':
                return renderRadarChartCard(cardId);
            case 'table':
                return renderTableCard(cardId);
            default:
                return null;
        }
    };
    
    // ============================================
    // RENDER
    // ============================================
    if (loading && incidents.length === 0) {
        return (
            <Box sx={{ p: 3 }}>
                <Grid container spacing={3}>
                    {[1, 2, 3, 4].map((item) => (
                        <Grid item xs={12} sm={6} md={3} key={item}>
                            <Skeleton variant="rectangular" height={140} sx={{ borderRadius: 2 }} />
                        </Grid>
                    ))}
                    {[1, 2, 3, 4].map((item) => (
                        <Grid item xs={12} md={6} key={item}>
                            <Skeleton variant="rectangular" height={400} sx={{ borderRadius: 2, mt: 2 }} />
                        </Grid>
                    ))}
                </Grid>
            </Box>
        );
    }
    
    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ p: 3 }}>
                {/* Header */}
                <Paper sx={{ p: 2, mb: 3, bgcolor: '#f8f9fa' }}>
                    <Grid container alignItems="center" justifyContent="space-between">
                        <Grid item>
                            <Typography variant="h4" gutterBottom>
                                Incident Management Dashboard
                            </Typography>
                            <Typography variant="subtitle1" color="textSecondary">
                                Overview and analytics of all incidents
                            </Typography>
                        </Grid>
                        
                        <Grid item>
                            <Box display="flex" gap={1} alignItems="center">
                                <Typography variant="body2" color="textSecondary">
                                    Last updated: {format(lastRefreshed, 'HH:mm:ss')}
                                </Typography>
                                
                                <Tooltip title="Refresh Data">
                                    <IconButton onClick={refreshData} color="primary">
                                        <RefreshIcon />
                                    </IconButton>
                                </Tooltip>
                                
                                <Tooltip title="Filters">
                                    <Badge badgeContent={Object.values(filters).filter(Boolean).length} color="primary">
                                        <IconButton onClick={() => setFilterDrawerOpen(true)} color="primary">
                                            <FilterIcon />
                                        </IconButton>
                                    </Badge>
                                </Tooltip>
                                
                                <Tooltip title="Customize Dashboard">
                                    <IconButton onClick={handleOpenCardDialog} color="primary">
                                        <ViewModuleIcon />
                                    </IconButton>
                                </Tooltip>
                                
                                <FormControl size="small" sx={{ minWidth: 150 }}>
                                    <Select
                                        value={viewMode}
                                        onChange={(e) => setViewMode(e.target.value)}
                                        displayEmpty
                                    >
                                        <MenuItem value="grid">Grid View</MenuItem>
                                        <MenuItem value="compact">Compact View</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>
                        </Grid>
                    </Grid>
                    
                    {/* Date Range Selector */}
                    <Box sx={{ mt: 2, display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                        <DatePicker
                            label="Start Date"
                            value={dateRange.start}
                            onChange={(date) => setDateRange({ ...dateRange, start: date })}
                            slotProps={{ textField: { size: 'small' } }}
                        />
                        <DatePicker
                            label="End Date"
                            value={dateRange.end}
                            onChange={(date) => setDateRange({ ...dateRange, end: date })}
                            slotProps={{ textField: { size: 'small' } }}
                        />
                        <Button 
                            variant="outlined" 
                            size="small"
                            onClick={() => setDateRange({
                                start: startOfMonth(new Date()),
                                end: endOfMonth(new Date())
                            })}
                        >
                            This Month
                        </Button>
                        <Button 
                            variant="outlined" 
                            size="small"
                            onClick={() => setDateRange({
                                start: subDays(new Date(), 7),
                                end: new Date()
                            })}
                        >
                            Last 7 Days
                        </Button>
                        <Button 
                            variant="outlined" 
                            size="small"
                            onClick={() => setDateRange({
                                start: subDays(new Date(), 30),
                                end: new Date()
                            })}
                        >
                            Last 30 Days
                        </Button>
                    </Box>
                </Paper>
                
                {error && (
                    <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}
                
                {/* Dashboard Cards Grid */}
                <Grid container spacing={3}>
                    {cards.map((cardId) => {
                        const card = CARD_TYPES[cardId];
                        if (!card) return null;
                        
                        const size = card?.size || 'medium';
                        
                        let gridSize = { xs: 12 };
                        if (size === 'small') {
                            gridSize = viewMode === 'compact' 
                                ? { xs: 12, sm: 6, md: 4, lg: 3 }
                                : { xs: 12, sm: 6, md: 4, lg: 3 };
                        } else if (size === 'medium') {
                            gridSize = viewMode === 'compact'
                                ? { xs: 12, md: 6 }
                                : { xs: 12, md: 6 };
                        } else if (size === 'large') {
                            gridSize = { xs: 12 };
                        }
                        
                        return (
                            <Grid item {...gridSize} key={cardId}>
                                {renderCard(cardId)}
                            </Grid>
                        );
                    })}
                </Grid>
                
                {/* Add Card FAB */}
                <Tooltip title="Add Card">
                    <Fab
                        color="primary"
                        sx={{ position: 'fixed', bottom: 16, right: 16 }}
                        onClick={handleOpenCardDialog}
                    >
                        <AddIcon />
                    </Fab>
                </Tooltip>
                
                {/* Card Customization Dialog */}
                <Dialog 
                    open={cardDialogOpen} 
                    onClose={handleCloseCardDialog}
                    maxWidth="md"
                    fullWidth
                >
                    <DialogTitle>
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">Customize Dashboard</Typography>
                            <Box>
                                <Button onClick={handleResetCards} size="small" sx={{ mr: 1 }}>
                                    Reset to Default
                                </Button>
                                <IconButton onClick={handleCloseCardDialog} size="small">
                                    <CloseIcon />
                                </IconButton>
                            </Box>
                        </Box>
                    </DialogTitle>
                    <DialogContent dividers>
                        <Typography variant="subtitle2" gutterBottom>
                            Available Cards
                        </Typography>
                        <Typography variant="body2" color="textSecondary" paragraph>
                            Drag and drop to reorder, check to add to dashboard
                        </Typography>
                        
                        <DragDropContext onDragEnd={handleDragEnd}>
                            <Droppable droppableId="cards">
                                {(provided) => (
                                    <List {...provided.droppableProps} ref={provided.innerRef}>
                                        {AVAILABLE_CARDS.map((card, index) => (
                                            <Draggable key={card.id} draggableId={card.id} index={index}>
                                                {(provided) => (
                                                    <ListItem
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        divider
                                                        secondaryAction={
                                                            <Switch
                                                                edge="end"
                                                                checked={selectedCards.includes(card.id)}
                                                                onChange={() => handleToggleCard(card.id)}
                                                            />
                                                        }
                                                    >
                                                        <MuiListItemIcon>
                                                            <Avatar sx={{ bgcolor: card.color, width: 32, height: 32 }}>
                                                                {card.icon}
                                                            </Avatar>
                                                        </MuiListItemIcon>
                                                        <MuiListItemText 
                                                            primary={card.title}
                                                            secondary={`${card.type} • ${card.size}`}
                                                        />
                                                    </ListItem>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </List>
                                )}
                            </Droppable>
                        </DragDropContext>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={handleCloseCardDialog}>Cancel</Button>
                        <Button onClick={handleSaveCards} variant="contained" color="primary">
                            Save Changes
                        </Button>
                    </DialogActions>
                </Dialog>
                
                {/* Filter Drawer */}
                <Drawer
                    anchor="right"
                    open={filterDrawerOpen}
                    onClose={() => setFilterDrawerOpen(false)}
                >
                    <Box sx={{ width: 350, p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Filters
                        </Typography>
                        <Divider sx={{ mb: 2 }} />
                        
                        <Grid container spacing={2}>
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Organization</InputLabel>
                                    <Select
                                        value={filters.organization}
                                        onChange={(e) => setFilters({...filters, organization: e.target.value})}
                                        label="Organization"
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        {organizations.map(org => (
                                            <MenuItem key={org._id} value={org._id}>{org.name}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Sector</InputLabel>
                                    <Select
                                        value={filters.sector}
                                        onChange={(e) => setFilters({...filters, sector: e.target.value})}
                                        label="Sector"
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        {sectors.map(sector => (
                                            <MenuItem key={sector._id} value={sector._id}>{sector.name}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Region</InputLabel>
                                    <Select
                                        value={filters.region}
                                        onChange={(e) => setFilters({...filters, region: e.target.value})}
                                        label="Region"
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        {regions.map(region => (
                                            <MenuItem key={region._id} value={region._id}>{region.name}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>
                            </Grid>
                            
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Incident Type</InputLabel>
                                    <Select
                                        value={filters.incidentType}
                                        onChange={(e) => setFilters({...filters, incidentType: e.target.value})}
                                        label="Incident Type"
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        <MenuItem value="manmade">Manmade</MenuItem>
                                        <MenuItem value="accident">Accident</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Category</InputLabel>
                                    <Select
                                        value={filters.incidentCategory}
                                        onChange={(e) => setFilters({...filters, incidentCategory: e.target.value})}
                                        label="Category"
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        <MenuItem value="physical_security">Physical Security</MenuItem>
                                        <MenuItem value="personnel_internal_security">Personnel Security</MenuItem>
                                        <MenuItem value="information_cyber_security">Cyber Security</MenuItem>
                                        <MenuItem value="emergency_safety">Emergency & Safety</MenuItem>
                                        <MenuItem value="asset_logistics_security">Asset Security</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            
                            <Grid item xs={12}>
                                <FormControl fullWidth size="small">
                                    <InputLabel>Status</InputLabel>
                                    <Select
                                        value={filters.status}
                                        onChange={(e) => setFilters({...filters, status: e.target.value})}
                                        label="Status"
                                    >
                                        <MenuItem value="">All</MenuItem>
                                        <MenuItem value="Draft">Draft</MenuItem>
                                        <MenuItem value="Under Review">Under Review</MenuItem>
                                        <MenuItem value="Approved">Approved</MenuItem>
                                        <MenuItem value="Rejected">Rejected</MenuItem>
                                        <MenuItem value="Closed">Closed</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>
                        
                        <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
                            <Button 
                                fullWidth 
                                variant="outlined"
                                onClick={() => setFilters({
                                    organization: '',
                                    sector: '',
                                    region: '',
                                    incidentType: '',
                                    incidentCategory: '',
                                    status: ''
                                })}
                            >
                                Clear All
                            </Button>
                            <Button 
                                fullWidth 
                                variant="contained"
                                onClick={() => setFilterDrawerOpen(false)}
                            >
                                Apply Filters
                            </Button>
                        </Box>
                        
                        <Box sx={{ mt: 3 }}>
                            <Typography variant="subtitle2" gutterBottom>
                                Auto-Refresh
                            </Typography>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={autoRefresh}
                                        onChange={(e) => setAutoRefresh(e.target.checked)}
                                    />
                                }
                                label="Enable auto-refresh"
                            />
                            {autoRefresh && (
                                <FormControl fullWidth size="small" sx={{ mt: 1 }}>
                                    <InputLabel>Refresh Interval</InputLabel>
                                    <Select
                                        value={refreshInterval}
                                        onChange={(e) => setRefreshInterval(e.target.value)}
                                        label="Refresh Interval"
                                    >
                                        <MenuItem value={60000}>1 minute</MenuItem>
                                        <MenuItem value={300000}>5 minutes</MenuItem>
                                        <MenuItem value={600000}>10 minutes</MenuItem>
                                        <MenuItem value={1800000}>30 minutes</MenuItem>
                                        <MenuItem value={3600000}>1 hour</MenuItem>
                                    </Select>
                                </FormControl>
                            )}
                        </Box>
                    </Box>
                </Drawer>
                
                {/* Card Menu */}
                <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleCardMenuClose}
                >
                    <MenuItem onClick={() => handleCardAction('refresh')}>
                        <ListItemIcon>
                            <RefreshIcon fontSize="small" />
                        </ListItemIcon>
                        <ListItemText>Refresh</ListItemText>
                    </MenuItem>
                    <Divider />
                    <MenuItem onClick={() => handleCardAction('remove')} sx={{ color: 'error.main' }}>
                        <ListItemIcon>
                            <DeleteIcon fontSize="small" color="error" />
                        </ListItemIcon>
                        <ListItemText>Remove Card</ListItemText>
                    </MenuItem>
                </Menu>
            </Box>
        </LocalizationProvider>
    );
};

export default IncidentDashboard;