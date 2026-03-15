

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    FormControlLabel,
    Radio,
    RadioGroup,
    FormLabel,
    FormGroup,
    Alert,
    CircularProgress,
    Chip,
    InputAdornment,
    IconButton,
    Tooltip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    List,
    ListItem,
    ListItemText,
    ListItemSecondaryAction,
    Switch,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    TableSortLabel,
    Badge,
    Checkbox,
    Avatar,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import FilterListIcon from '@mui/icons-material/FilterList';
import RefreshIcon from '@mui/icons-material/Refresh';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import SettingsIcon from '@mui/icons-material/Settings';
import api from '../services/api';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

// Generate consistent color based on state name
const getStateColor = (state) => {
    if (!state) return { color: '#6B7280', bgColor: '#F3F4F6' };

    // Generate a hash from the state name for consistent coloring
    const hash = state.split('').reduce((acc, char) => {
        return char.charCodeAt(0) + ((acc << 5) - acc);
    }, 0);

    // Predefined color pairs for different states
    const colorPairs = [
        { color: '#6B7280', bgColor: '#F3F4F6' }, // gray
        { color: '#2563EB', bgColor: '#DBEAFE' }, // blue
        { color: '#B45309', bgColor: '#FEF3C7' }, // orange
        { color: '#059669', bgColor: '#D1FAE5' }, // green
        { color: '#7C3AED', bgColor: '#EDE9FE' }, // purple
        { color: '#DB2777', bgColor: '#FCE7F3' }, // pink
        { color: '#DC2626', bgColor: '#FEE2E2' }, // red
        { color: '#0D9488', bgColor: '#CCFBF1' }, // teal
        { color: '#4F46E5', bgColor: '#E0E7FF' }, // indigo
        { color: '#EA580C', bgColor: '#FFEDD5' }, // orange dark
        { color: '#16A34A', bgColor: '#DCFCE7' }, // green light
        { color: '#9333EA', bgColor: '#F3E8FF' }, // purple light
    ];

    // Use the hash to pick a consistent color pair
    const index = Math.abs(hash) % colorPairs.length;
    return colorPairs[index];
};

// Helper function to safely render any value - FIXED VERSION (removed duplicate code)
const safeRender = (value, columnId = '') => {
    // Handle reportDate specifically
    if (columnId === 'reportDate') {
        if (value) {
            const date = new Date(value);
            if (!isNaN(date.getTime())) {
                return date.toLocaleDateString();
            }
        }
        return '-';
    }

    if (value === null || value === undefined) {
        return '-';
    }

    if (typeof value === 'object') {
        if (Array.isArray(value)) {
            return value.length > 0 ? value.join(', ') : '-';
        }

        // Handle suspects object specifically
        if (columnId === 'suspects' || (value && (value.arrestedCount !== undefined || value.escapedCount !== undefined || value.noneSuspect !== undefined))) {
            const parts = [];
            if (value.arrestedCount) parts.push(`Arrested: ${value.arrestedCount}`);
            if (value.escapedCount) parts.push(`Escaped: ${value.escapedCount}`);
            if (value.noneSuspect) parts.push('No Suspects');
            return parts.length > 0 ? parts.join(', ') : '-';
        }

        // Handle objects with name property (like lookup values)
        if (value.name) {
            return value.name;
        }

        // Handle date objects
        if (value instanceof Date) {
            return value.toLocaleDateString();
        }

        // For any other object, return a placeholder or stringify
        return '[Complex Data]';
    }

    return value;
};

// Helper function to format category labels
const formatCategoryLabel = (category) => {
    if (!category) return '';
    return category
        .replace(/_/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
};

// Helper function to format incident type labels
const formatIncidentTypeLabel = (type) => {
    if (!type) return '';
    return type === 'manmade' ? 'Manmade' :
        type === 'accident' ? 'Accident' :
            type.charAt(0).toUpperCase() + type.slice(1);
};

// Column definitions for the report table
const DEFAULT_COLUMNS = [
    { id: 'select', label: '', visible: true, width: 50, sortable: false },
    { id: 'reportDate', label: 'Report Date', visible: true, width: 120, sortable: true },
    { id: 'reportTime', label: 'Time', visible: true, width: 100, sortable: true },
    { id: 'organization', label: 'Organization', visible: true, width: 150, sortable: true },
    { id: 'sector', label: 'Sector', visible: true, width: 150, sortable: true },
    { id: 'region', label: 'Region', visible: true, width: 120, sortable: true },
    { id: 'subCity', label: 'Sub City', visible: true, width: 120, sortable: true },
    { id: 'district', label: 'District', visible: true, width: 120, sortable: true },
    { id: 'town', label: 'Town', visible: true, width: 120, sortable: true },
    { id: 'specificArea', label: 'Specific Area', visible: false, width: 150, sortable: true },
    { id: 'incidentType', label: 'Incident Type', visible: true, width: 120, sortable: true },
    { id: 'incidentCategory', label: 'Category', visible: true, width: 150, sortable: true },
    { id: 'damageInflicted', label: 'Damage Type', visible: true, width: 150, sortable: true },
    { id: 'personDamage', label: 'Person Damage', visible: false, width: 150, sortable: true },
    { id: 'deathCount', label: 'Deaths', visible: true, width: 80, sortable: true },
    { id: 'injuredCount', label: 'Injured', visible: true, width: 80, sortable: true },
    { id: 'propertyDamage', label: 'Property Damage', visible: false, width: 120, sortable: true },
    { id: 'financialLoss', label: 'Financial Loss', visible: false, width: 120, sortable: true },
    { id: 'brandDamage', label: 'Brand Damage', visible: false, width: 120, sortable: true },
    { id: 'description', label: 'Description', visible: false, width: 200, sortable: true },
    { id: 'modusOperandi', label: 'Modus Operandi', visible: false, width: 150, sortable: true },
    { id: 'actionsTaken', label: 'Actions Taken', visible: true, width: 150, sortable: true },
    { id: 'executedBy', label: 'Executed By', visible: true, width: 120, sortable: true },
    { id: 'suspects', label: 'Suspects', visible: true, width: 120, sortable: true },
    { id: 'arrestedCount', label: 'Arrested', visible: false, width: 80, sortable: true },
    { id: 'escapedCount', label: 'Escaped', visible: false, width: 80, sortable: true },
    { id: 'mainCause', label: 'Main Cause', visible: false, width: 150, sortable: true },
    { id: 'expectedSupport', label: 'Expected Support', visible: false, width: 150, sortable: true },
    { id: 'reportedByName', label: 'Reported By', visible: true, width: 150, sortable: true },
    { id: 'reportedByDate', label: 'Report Date', visible: true, width: 120, sortable: true },
    { id: 'status', label: 'Status', visible: true, width: 120, sortable: true },
];

// Filter types for dynamic filters
const FILTER_TYPES = {
    TEXT: 'text',
    SELECT: 'select',
    DATE_RANGE: 'dateRange',
    NUMBER: 'number',
};

// Available filters configuration
const AVAILABLE_FILTERS = [
    { id: 'reportDate', label: 'Report Date', type: FILTER_TYPES.DATE_RANGE, icon: '📅' },
    { id: 'reportTime', label: 'Time', type: FILTER_TYPES.TEXT, icon: '⏰' },
    { id: 'organization', label: 'Organization', type: FILTER_TYPES.SELECT, icon: '🏢' },
    { id: 'sector', label: 'Sector', type: FILTER_TYPES.SELECT, icon: '📊' },
    { id: 'region', label: 'Region', type: FILTER_TYPES.SELECT, icon: '📍' },
    { id: 'subCity', label: 'Sub City', type: FILTER_TYPES.SELECT, icon: '🏘️' },
    { id: 'district', label: 'District', type: FILTER_TYPES.SELECT, icon: '🗺️' },
    { id: 'town', label: 'Town', type: FILTER_TYPES.SELECT, icon: '🌆' },
    { id: 'incidentType', label: 'Incident Type', type: FILTER_TYPES.SELECT, icon: '⚠️' },
    { id: 'incidentCategory', label: 'Category', type: FILTER_TYPES.SELECT, icon: '📋' },
    { id: 'deathCount', label: 'Deaths', type: FILTER_TYPES.NUMBER, icon: '💀' },
    { id: 'injuredCount', label: 'Injured', type: FILTER_TYPES.NUMBER, icon: '🏥' },
    { id: 'status', label: 'Status', type: FILTER_TYPES.SELECT, icon: '🔵' },
    { id: 'reportedByName', label: 'Reported By', type: FILTER_TYPES.TEXT, icon: '👤' },
    { id: 'mainCause', label: 'Main Cause', type: FILTER_TYPES.TEXT, icon: '❓' },
    { id: 'expectedSupport', label: 'Expected Support', type: FILTER_TYPES.TEXT, icon: '🆘' }
];

const IncidentReport = () => {
    // ============================================
    // STATE MANAGEMENT
    // ============================================
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const printRef = useRef();

    // ============================================
    // REPORT DATA STATE
    // ============================================
    const [incidents, setIncidents] = useState([]);
    const [filteredIncidents, setFilteredIncidents] = useState([]);
    const [selectedIncidents, setSelectedIncidents] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [orderBy, setOrderBy] = useState('reportDate');
    const [order, setOrder] = useState('desc');
    const [searchTerm, setSearchTerm] = useState('');

    // ============================================
    // DYNAMIC FILTER STATE
    // ============================================
    const [filters, setFilters] = useState(() => {
        const savedFilters = localStorage.getItem('incidentReportFilters');
        return savedFilters ? JSON.parse(savedFilters) : {};
    });
    const [activeFilters, setActiveFilters] = useState(() => {
        const saved = localStorage.getItem('incidentReportActiveFilters');
        return saved ? JSON.parse(saved) : ['organization', 'incidentType', 'incidentCategory', 'status'];
    });
    const [filterDialogOpen, setFilterDialogOpen] = useState(false);
    const [tempFilters, setTempFilters] = useState([]);
    const [showFilters, setShowFilters] = useState(false);
    const [filterOptions, setFilterOptions] = useState({});

    // ============================================
    // COLUMN MANAGEMENT STATE
    // ============================================
    const [columns, setColumns] = useState(() => {
        const savedColumns = localStorage.getItem('incidentReportColumns');
        return savedColumns ? JSON.parse(savedColumns) : DEFAULT_COLUMNS;
    });
    const [columnDialogOpen, setColumnDialogOpen] = useState(false);
    const [tempColumns, setTempColumns] = useState([]);

    // ============================================
    // EXPORT/PRINT STATE
    // ============================================
    const [exportDialogOpen, setExportDialogOpen] = useState(false);
    const [exportFormat, setExportFormat] = useState('excel');
    const [exportLoading, setExportLoading] = useState(false);
    const [printDialogOpen, setPrintDialogOpen] = useState(false);
    const [printOptions, setPrintOptions] = useState({
        includeFilters: true,
        includeSummary: true,
        pageSize: 'A4',
        orientation: 'landscape'
    });

    // ============================================
    // LOAD INCIDENTS
    // ============================================
    useEffect(() => {
        loadIncidents();
    }, []);

    // ============================================
    // FILTER AND SEARCH EFFECT
    // ============================================
    useEffect(() => {
        filterIncidents();
    }, [incidents, searchTerm, filters]);

    // Save preferences to localStorage
    useEffect(() => {
        localStorage.setItem('incidentReportColumns', JSON.stringify(columns));
    }, [columns]);

    useEffect(() => {
        localStorage.setItem('incidentReportFilters', JSON.stringify(filters));
    }, [filters]);

    useEffect(() => {
        localStorage.setItem('incidentReportActiveFilters', JSON.stringify(activeFilters));
    }, [activeFilters]);

    // Generate filter options from incidents
    const generateFilterOptions = (incidentsData) => {
        const options = {};

        AVAILABLE_FILTERS.forEach(filter => {
            if (filter.type === FILTER_TYPES.SELECT) {
                const values = new Set();

                incidentsData.forEach(incident => {
                    let value = incident[filter.id];

                    if (filter.id === 'organization' && incident.organization) {
                        values.add(JSON.stringify({
                            value: incident.organization._id,
                            label: incident.organization.name
                        }));
                    } else if (filter.id === 'sector' && incident.sector) {
                        values.add(JSON.stringify({
                            value: incident.sector._id,
                            label: incident.sector.name
                        }));
                    } else if (filter.id === 'region' && incident.region) {
                        values.add(JSON.stringify({
                            value: incident.region._id,
                            label: incident.region.name
                        }));
                    } else if (filter.id === 'subCity' && incident.subCity) {
                        values.add(JSON.stringify({
                            value: incident.subCity._id,
                            label: incident.subCity.name
                        }));
                    } else if (filter.id === 'district' && incident.district) {
                        values.add(JSON.stringify({
                            value: incident.district._id,
                            label: incident.district.name
                        }));
                    } else if (filter.id === 'town' && incident.town) {
                        values.add(JSON.stringify({
                            value: incident.town._id,
                            label: incident.town.name
                        }));
                    } else if (filter.id === 'status') {
                        const status = incident.workflow_state || incident.status || 'Draft';
                        values.add(JSON.stringify({ value: status, label: status }));
                    } else if (value && typeof value === 'object') {
                        if (value.name) {
                            values.add(JSON.stringify({ value: value._id, label: value.name }));
                        }
                    } else if (value) {
                        let label = value;
                        if (filter.id === 'incidentCategory') {
                            label = formatCategoryLabel(value);
                        } else if (filter.id === 'incidentType') {
                            label = formatIncidentTypeLabel(value);
                        }
                        values.add(JSON.stringify({ value, label }));
                    }
                });

                options[filter.id] = Array.from(values)
                    .map(v => JSON.parse(v))
                    .sort((a, b) => a.label.localeCompare(b.label));
            }
        });

        return options;
    };

    // Load incidents for the report
    const loadIncidents = async () => {
        setLoading(true);
        try {
            const response = await api.get('/incidents');
            const incidentsData = response.data.incidents || response.data.data || [];

            // Enhance incidents with normalized reporter data
            const enhancedIncidents = incidentsData.map((incident) => {
                const getReporterName = () => {
                    if (incident.reportedBy) {
                        if (typeof incident.reportedBy === 'object') {
                            const firstName = incident.reportedBy.firstName || '';
                            const lastName = incident.reportedBy.lastName || '';
                            const fullName = `${firstName} ${lastName}`.trim();
                            if (fullName) return fullName;
                            if (incident.reportedBy.name) return incident.reportedBy.name;
                        }
                    }
                    if (incident.reporterName) return incident.reporterName;
                    if (incident.user) {
                        const firstName = incident.user.firstName || '';
                        const lastName = incident.user.lastName || '';
                        const fullName = `${firstName} ${lastName}`.trim();
                        if (fullName) return fullName;
                        if (incident.user.name) return incident.user.name;
                        if (incident.user.email) return incident.user.email.split('@')[0];
                    }
                    return 'N/A';
                };

                return {
                    ...incident,
                    reportedByName: getReporterName(),
                    reporterDisplayName: getReporterName(),
                    displayStatus: incident.workflow_state || incident.status || 'Draft'
                };
            });

            setIncidents(enhancedIncidents);
            setFilteredIncidents(enhancedIncidents);

            const options = generateFilterOptions(enhancedIncidents);
            setFilterOptions(options);

        } catch (error) {
            console.error('Error loading incidents:', error);
            setError('Failed to load incidents');
        } finally {
            setLoading(false);
        }
    };

    // ============================================
    // DYNAMIC FILTER COMPONENT
    // ============================================
    const DynamicFilter = ({ filter, value, onChange }) => {
        const getOptionLabel = (filterId, option) => {
            if (filterId === 'incidentCategory') {
                return formatCategoryLabel(option.label);
            } else if (filterId === 'incidentType') {
                return formatIncidentTypeLabel(option.label);
            }
            return option.label;
        };

        switch (filter.type) {
            case FILTER_TYPES.TEXT:
                return (
                    <TextField
                        fullWidth
                        size="small"
                        placeholder={`Filter by ${filter.label}`}
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        InputProps={{
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" />
                                </InputAdornment>
                            ),
                        }}
                    />
                );

            case FILTER_TYPES.SELECT:
                return (
                    <FormControl fullWidth size="small">
                        <InputLabel>{filter.label}</InputLabel>
                        <Select
                            value={value || ''}
                            onChange={(e) => onChange(e.target.value)}
                            label={filter.label}
                        >
                            <MenuItem value="">All</MenuItem>
                            {filterOptions[filter.id]?.map(opt => (
                                <MenuItem key={opt.value} value={opt.value}>
                                    {getOptionLabel(filter.id, opt)}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                );

            case FILTER_TYPES.DATE_RANGE:
                return (
                    <Box display="flex" gap={1}>
                        <DatePicker
                            label="From"
                            value={value?.start || null}
                            onChange={(date) => onChange({ ...value, start: date })}
                            slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        />
                        <DatePicker
                            label="To"
                            value={value?.end || null}
                            onChange={(date) => onChange({ ...value, end: date })}
                            slotProps={{ textField: { size: 'small', fullWidth: true } }}
                        />
                    </Box>
                );

            case FILTER_TYPES.NUMBER:
                return (
                    <TextField
                        fullWidth
                        size="small"
                        type="number"
                        placeholder={`Filter by ${filter.label}`}
                        value={value || ''}
                        onChange={(e) => onChange(e.target.value)}
                        InputProps={{ inputProps: { min: 0 } }}
                    />
                );

            default:
                return null;
        }
    };

    // ============================================
    // FILTER FUNCTIONS
    // ============================================
    const filterIncidents = () => {
        let filtered = [...incidents];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(incident =>
                incident.organization?.name?.toLowerCase().includes(term) ||
                incident.incidentType?.toLowerCase().includes(term) ||
                incident.incidentCategory?.toLowerCase().includes(term) ||
                incident.description?.toLowerCase().includes(term) ||
                incident.reportedByName?.toLowerCase().includes(term)
            );
        }

        Object.keys(filters).forEach(key => {
            const filterValue = filters[key];
            if (!filterValue) return;

            filtered = filtered.filter(incident => {
                let incidentValue = incident[key];

                if (key === 'organization') {
                    incidentValue = incident.organization?._id;
                } else if (key === 'sector') {
                    incidentValue = incident.sector?._id;
                } else if (key === 'region') {
                    incidentValue = incident.region?._id;
                } else if (key === 'subCity') {
                    incidentValue = incident.subCity?._id;
                } else if (key === 'district') {
                    incidentValue = incident.district?._id;
                } else if (key === 'town') {
                    incidentValue = incident.town?._id;
                } else if (key === 'status') {
                    incidentValue = incident.workflow_state || incident.status || 'Draft';
                } else if (incidentValue && typeof incidentValue === 'object') {
                    incidentValue = incidentValue._id || incidentValue.name;
                }

                const filterDef = AVAILABLE_FILTERS.find(f => f.id === key);

                switch (filterDef?.type) {
                    case FILTER_TYPES.TEXT:
                        return String(incidentValue || '')
                            .toLowerCase()
                            .includes(String(filterValue).toLowerCase());

                    case FILTER_TYPES.SELECT:
                        return incidentValue === filterValue;

                    case FILTER_TYPES.DATE_RANGE:
                        const date = new Date(incident.reportDate);
                        return (!filterValue.start || date >= new Date(filterValue.start)) &&
                            (!filterValue.end || date <= new Date(filterValue.end));

                    case FILTER_TYPES.NUMBER:
                        return Number(incidentValue) === Number(filterValue);

                    default:
                        return true;
                }
            });
        });

        setFilteredIncidents(filtered);
    };

    // ============================================
    // SORTING FUNCTIONS
    // ============================================
    const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const getSortedIncidents = useMemo(() => {
        return () => {
            const sorted = [...filteredIncidents].sort((a, b) => {
                let aValue = a[orderBy];
                let bValue = b[orderBy];

                if (orderBy.includes('.')) {
                    const parts = orderBy.split('.');
                    aValue = parts.reduce((obj, part) => obj?.[part], a);
                    bValue = parts.reduce((obj, part) => obj?.[part], b);
                }

                if (orderBy === 'reportDate') {
                    aValue = new Date(aValue);
                    bValue = new Date(bValue);
                }

                if (aValue < bValue) {
                    return order === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return order === 'asc' ? 1 : -1;
                }
                return 0;
            });

            return sorted;
        };
    }, [filteredIncidents, orderBy, order]);

    // ============================================
    // SELECTION FUNCTIONS
    // ============================================
    const handleSelectAll = (event) => {
        if (event.target.checked) {
            const newSelected = filteredIncidents.map(incident => incident._id);
            setSelectedIncidents(newSelected);
        } else {
            setSelectedIncidents([]);
        }
    };

    const handleSelect = (id) => {
        const selectedIndex = selectedIncidents.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selectedIncidents, id);
        } else if (selectedIndex === 0) {
            newSelected = newSelected.concat(selectedIncidents.slice(1));
        } else if (selectedIndex === selectedIncidents.length - 1) {
            newSelected = newSelected.concat(selectedIncidents.slice(0, -1));
        } else if (selectedIndex > 0) {
            newSelected = newSelected.concat(
                selectedIncidents.slice(0, selectedIndex),
                selectedIncidents.slice(selectedIndex + 1)
            );
        }

        setSelectedIncidents(newSelected);
    };

    // ============================================
    // COLUMN MANAGEMENT FUNCTIONS
    // ============================================
    const handleOpenColumnDialog = () => {
        setTempColumns([...columns]);
        setColumnDialogOpen(true);
    };

    const handleCloseColumnDialog = () => {
        setColumnDialogOpen(false);
    };

    const handleSaveColumns = () => {
        setColumns(tempColumns);
        setColumnDialogOpen(false);
    };

    const handleToggleColumn = (columnId) => {
        setTempColumns(prev =>
            prev.map(col =>
                col.id === columnId ? { ...col, visible: !col.visible } : col
            )
        );
    };

    const handleDragEnd = (result) => {
        if (!result.destination) return;

        const items = Array.from(tempColumns);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setTempColumns(items);
    };

    const handleResetColumns = () => {
        setTempColumns(DEFAULT_COLUMNS);
    };

    // ============================================
    // FILTER MANAGEMENT FUNCTIONS
    // ============================================
    const handleOpenFilterDialog = () => {
        setTempFilters(AVAILABLE_FILTERS.map(f => ({
            ...f,
            active: activeFilters.includes(f.id)
        })));
        setFilterDialogOpen(true);
    };

    const handleCloseFilterDialog = () => {
        setFilterDialogOpen(false);
    };

    const handleSaveFilters = () => {
        const newActiveFilters = tempFilters
            .filter(f => f.active)
            .map(f => f.id);
        setActiveFilters(newActiveFilters);

        const newFilters = { ...filters };
        Object.keys(newFilters).forEach(key => {
            if (!newActiveFilters.includes(key)) {
                delete newFilters[key];
            }
        });
        setFilters(newFilters);

        setFilterDialogOpen(false);
    };

    const handleToggleFilter = (filterId) => {
        setTempFilters(prev =>
            prev.map(f =>
                f.id === filterId ? { ...f, active: !f.active } : f
            )
        );
    };

    const handleFilterDragEnd = (result) => {
        if (!result.destination) return;

        const items = Array.from(tempFilters);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setTempFilters(items);
    };

    const handleClearFilter = (filterId) => {
        const newFilters = { ...filters };
        delete newFilters[filterId];
        setFilters(newFilters);
    };

    // ============================================
    // EXPORT FUNCTIONS
    // ============================================
    const handleExport = async () => {
        setExportLoading(true);
        try {
            const dataToExport = selectedIncidents.length > 0
                ? incidents.filter(inc => selectedIncidents.includes(inc._id))
                : filteredIncidents;

            const exportData = dataToExport.map(incident => {
                const row = {};
                columns.filter(col => col.visible).forEach(col => {
                    if (col.id === 'select') return;

                    let value = incident[col.id];

                    if (col.id.includes('.')) {
                        const parts = col.id.split('.');
                        value = parts.reduce((obj, part) => obj?.[part], incident);
                    }

                    if (col.id === 'reportDate') {
                        value = value ? new Date(value).toLocaleDateString() : '';
                    } else if (col.id === 'damageInflicted' && Array.isArray(value)) {
                        value = value.join(', ');
                    } else if (col.id === 'actionsTaken' && Array.isArray(value)) {
                        value = value.join(', ');
                    } else if (col.id === 'status') {
                        value = incident.displayStatus || 'Draft';
                    } else if (value && typeof value === 'object') {
                        if (value.name) {
                            value = value.name;
                        } else if (col.id === 'suspects') {
                            const parts = [];
                            if (value.arrestedCount) parts.push(`Arrested: ${value.arrestedCount}`);
                            if (value.escapedCount) parts.push(`Escaped: ${value.escapedCount}`);
                            if (value.noneSuspect) parts.push('No Suspects');
                            value = parts.length > 0 ? parts.join(', ') : '';
                        } else {
                            value = JSON.stringify(value);
                        }
                    } else if (col.id === 'incidentCategory') {
                        value = formatCategoryLabel(value);
                    } else if (col.id === 'incidentType') {
                        value = formatIncidentTypeLabel(value);
                    }

                    row[col.label] = value || '';
                });
                return row;
            });

            if (exportFormat === 'excel') {
                exportToExcel(exportData);
            } else if (exportFormat === 'pdf') {
                await exportToPDF(exportData);
            } else if (exportFormat === 'csv') {
                exportToCSV(exportData);
            }

            setExportDialogOpen(false);
            setSuccess(`Successfully exported ${exportData.length} records`);
            setTimeout(() => setSuccess(''), 3000);
        } catch (error) {
            console.error('Export error:', error);
            setError('Failed to export data');
            setTimeout(() => setError(''), 3000);
        } finally {
            setExportLoading(false);
        }
    };

    const exportToExcel = (data) => {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Incidents');

        const maxWidth = 50;
        const colWidths = [];
        Object.keys(data[0] || {}).forEach(key => {
            const maxLength = Math.max(
                key.length,
                ...data.map(row => String(row[key] || '').length)
            );
            colWidths.push({ wch: Math.min(maxLength, maxWidth) });
        });
        worksheet['!cols'] = colWidths;

        XLSX.writeFile(workbook, `incident_report_${new Date().toISOString().split('T')[0]}.xlsx`);
    };

    const exportToCSV = (data) => {
        const worksheet = XLSX.utils.json_to_sheet(data);
        const csv = XLSX.utils.sheet_to_csv(worksheet);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', `incident_report_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const exportToPDF = async (data) => {
        const doc = new jsPDF({
            orientation: printOptions.orientation,
            unit: 'mm',
            format: printOptions.pageSize
        });

        doc.setFontSize(16);
        doc.text('Incident Report', 14, 15);
        doc.setFontSize(10);
        doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 22);

        if (printOptions.includeSummary) {
            doc.setFontSize(12);
            doc.text('Summary', 14, 32);
            doc.setFontSize(10);
            doc.text(`Total Records: ${data.length}`, 14, 38);
            doc.text(`Selected Records: ${selectedIncidents.length}`, 14, 44);

            if (Object.keys(filters).length > 0 && printOptions.includeFilters) {
                doc.text('Active Filters:', 14, 50);
                let yPos = 56;
                Object.keys(filters).forEach(key => {
                    if (filters[key]) {
                        let filterValue = filters[key];
                        if (typeof filterValue === 'object') {
                            filterValue = `${filterValue.start?.toLocaleDateString()} - ${filterValue.end?.toLocaleDateString()}`;
                        }
                        doc.text(`  ${key}: ${filterValue}`, 14, yPos);
                        yPos += 6;
                    }
                });
            }
        }

        const visibleColumns = columns.filter(col => col.visible && col.id !== 'select');
        const tableHeaders = visibleColumns.map(col => col.label);
        const tableData = data.map(incident => {
            return visibleColumns.map(col => {
                let value = incident[col.label] || '';
                if (col.label === 'Status') {
                    return incident.displayStatus || 'Draft';
                }
                return String(value);
            });
        });

        doc.autoTable({
            head: [tableHeaders],
            body: tableData,
            startY: printOptions.includeSummary ? 70 : 30,
            styles: { fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [41, 128, 185], textColor: 255 },
            alternateRowStyles: { fillColor: [245, 245, 245] },
            margin: { top: 30 }
        });

        doc.save(`incident_report_${new Date().toISOString().split('T')[0]}.pdf`);
    };

    // ============================================
    // PRINT FUNCTIONS
    // ============================================
    const handlePrint = () => {
        const printContent = printRef.current;
        const printWindow = window.open('', '_blank');

        printWindow.document.write(`
            <html>
                <head>
                    <title>Incident Report</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        h1 { color: #333; }
                        table { border-collapse: collapse; width: 100%; margin-top: 20px; }
                        th { background-color: #4CAF50; color: white; padding: 10px; text-align: left; }
                        td { border: 1px solid #ddd; padding: 8px; }
                        tr:nth-child(even) { background-color: #f2f2f2; }
                        .header { margin-bottom: 20px; }
                        .summary { margin-bottom: 20px; padding: 10px; background-color: #f9f9f9; }
                        @media print {
                            th { background-color: #4CAF50 !important; color: white !important; }
                        }
                    </style>
                </head>
                <body>
                    ${printContent.outerHTML}
                </body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    };

    // ============================================
    // RENDER LOADING STATE
    // ============================================
    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
                <Typography sx={{ ml: 2 }}>
                    Loading incidents...
                </Typography>
            </Box>
        );
    }

    // ============================================
    // MAIN RENDER
    // ============================================
    return (
        <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box>
                {/* Header with Actions */}
                <Paper sx={{ p: 3, mb: 3, bgcolor: '#f8f9fa' }}>
                    <Grid container alignItems="center" justifyContent="space-between">
                        <Grid item>
                            <Typography variant="h4" gutterBottom>
                                Incident Report
                            </Typography>
                            <Typography variant="subtitle1" color="textSecondary">
                                View, export, and manage incident reports
                            </Typography>
                        </Grid>

                        {/* Action Buttons */}
                        <Grid item>
                            <Box display="flex" alignItems="center" gap={1}>
                                <Tooltip title="Refresh Data">
                                    <IconButton onClick={loadIncidents} color="primary">
                                        <RefreshIcon />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Toggle Filters Panel">
                                    <IconButton
                                        onClick={() => setShowFilters(!showFilters)}
                                        color={showFilters ? 'primary' : 'default'}
                                    >
                                        <FilterListIcon />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Customize Filters">
                                    <IconButton
                                        onClick={handleOpenFilterDialog}
                                        color="primary"
                                    >
                                        <Badge badgeContent={activeFilters.length} color="primary">
                                            <SettingsIcon />
                                        </Badge>
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Customize Columns">
                                    <IconButton onClick={handleOpenColumnDialog} color="primary">
                                        <ViewColumnIcon />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Export">
                                    <IconButton onClick={() => setExportDialogOpen(true)} color="primary">
                                        <FileDownloadIcon />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Print">
                                    <IconButton onClick={() => setPrintDialogOpen(true)} color="primary">
                                        <PrintIcon />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Grid>
                    </Grid>

                    {/* Search Bar */}
                    <Box sx={{ mt: 2 }}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder="Search incidents..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon />
                                    </InputAdornment>
                                ),
                                endAdornment: searchTerm && (
                                    <InputAdornment position="end">
                                        <IconButton onClick={() => setSearchTerm('')} size="small">
                                            <ClearIcon />
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                        />
                    </Box>

                    {/* Dynamic Filters Panel */}
                    {showFilters && (
                        <Paper sx={{ p: 2, mt: 2 }} variant="outlined">
                            <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                                <Typography variant="h6">
                                    Active Filters
                                    <Chip
                                        size="small"
                                        label={`${Object.keys(filters).length} applied`}
                                        sx={{ ml: 1 }}
                                    />
                                </Typography>
                                <Button
                                    size="small"
                                    startIcon={<SettingsIcon />}
                                    onClick={handleOpenFilterDialog}
                                >
                                    Customize
                                </Button>
                            </Box>

                            <Grid container spacing={2}>
                                {AVAILABLE_FILTERS
                                    .filter(f => activeFilters.includes(f.id))
                                    .map(filter => (
                                        <Grid item xs={12} sm={6} md={4} key={filter.id}>
                                            <Box sx={{ position: 'relative' }}>
                                                <Typography
                                                    variant="caption"
                                                    color="textSecondary"
                                                    sx={{ ml: 1, mb: 0.5, display: 'block' }}
                                                >
                                                    {filter.icon} {filter.label}
                                                </Typography>
                                                <DynamicFilter
                                                    filter={filter}
                                                    value={filters[filter.id]}
                                                    onChange={(value) => {
                                                        setFilters(prev => ({
                                                            ...prev,
                                                            [filter.id]: value
                                                        }));
                                                    }}
                                                />
                                                {filters[filter.id] && (
                                                    <IconButton
                                                        size="small"
                                                        sx={{ position: 'absolute', top: 0, right: 0 }}
                                                        onClick={() => handleClearFilter(filter.id)}
                                                    >
                                                        <ClearIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                            </Box>
                                        </Grid>
                                    ))}

                                {activeFilters.length === 0 && (
                                    <Grid item xs={12}>
                                        <Alert severity="info">
                                            No filters active. Click "Customize" to add filters.
                                        </Alert>
                                    </Grid>
                                )}

                                {Object.keys(filters).length > 0 && (
                                    <Grid item xs={12}>
                                        <Button
                                            variant="outlined"
                                            size="small"
                                            onClick={() => setFilters({})}
                                            startIcon={<ClearIcon />}
                                        >
                                            Clear All Filters
                                        </Button>
                                    </Grid>
                                )}
                            </Grid>
                        </Paper>
                    )}
                </Paper>

                {error && (
                    <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
                        {error}
                    </Alert>
                )}

                {success && (
                    <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSuccess('')}>
                        {success}
                    </Alert>
                )}

                {/* Report Table */}
                <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                    <TableContainer sx={{ maxHeight: 'calc(100vh - 300px)' }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow>
                                    {columns.filter(col => col.visible).map((column) => (
                                        <TableCell
                                            key={column.id}
                                            style={{ minWidth: column.width, fontWeight: 'bold' }}
                                            sortDirection={orderBy === column.id ? order : false}
                                        >
                                            {column.id === 'select' ? (
                                                <Checkbox
                                                    indeterminate={selectedIncidents.length > 0 && selectedIncidents.length < filteredIncidents.length}
                                                    checked={filteredIncidents.length > 0 && selectedIncidents.length === filteredIncidents.length}
                                                    onChange={handleSelectAll}
                                                />
                                            ) : column.sortable ? (
                                                <TableSortLabel
                                                    active={orderBy === column.id}
                                                    direction={orderBy === column.id ? order : 'asc'}
                                                    onClick={() => handleRequestSort(column.id)}
                                                >
                                                    {column.label}
                                                </TableSortLabel>
                                            ) : (
                                                column.label
                                            )}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {getSortedIncidents()
                                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                                    .map((incident) => {
                                        const isSelected = selectedIncidents.includes(incident._id);
                                        const stateColors = getStateColor(incident.displayStatus);

                                        return (
                                            <TableRow
                                                hover
                                                key={incident._id}
                                                selected={isSelected}
                                            >
                                                {columns.filter(col => col.visible).map((column) => {
                                                    if (column.id === 'select') {
                                                        return (
                                                            <TableCell key="select">
                                                                <Checkbox
                                                                    checked={isSelected}
                                                                    onChange={() => handleSelect(incident._id)}
                                                                />
                                                            </TableCell>
                                                        );
                                                    }

                                                    if (column.id === 'status') {
                                                        return (
                                                            <TableCell key="status">
                                                                <Chip
                                                                    label={incident.displayStatus}
                                                                    size="small"
                                                                    sx={{
                                                                        backgroundColor: stateColors.bgColor,
                                                                        color: stateColors.color,
                                                                        fontWeight: 500
                                                                    }}
                                                                />
                                                            </TableCell>
                                                        );
                                                    }

                                                    if (column.id === 'reportedByName') {
                                                        let reporterName = 'N/A';

                                                        if (incident.reportedBy && typeof incident.reportedBy === 'object') {
                                                            const firstName = incident.reportedBy.firstName || '';
                                                            const lastName = incident.reportedBy.lastName || '';
                                                            reporterName = `${firstName} ${lastName}`.trim();
                                                            if (!reporterName && incident.reportedBy.name) {
                                                                reporterName = incident.reportedBy.name;
                                                            }
                                                        } else if (incident.reporterName) {
                                                            reporterName = incident.reporterName;
                                                        } else if (incident.user) {
                                                            const firstName = incident.user.firstName || '';
                                                            const lastName = incident.user.lastName || '';
                                                            reporterName = `${firstName} ${lastName}`.trim();
                                                            if (!reporterName && incident.user.name) {
                                                                reporterName = incident.user.name;
                                                            }
                                                        }

                                                        return (
                                                            <TableCell key="reportedByName">
                                                                <Box display="flex" alignItems="center" gap={1}>
                                                                    <Avatar
                                                                        sx={{
                                                                            width: 28,
                                                                            height: 28,
                                                                            bgcolor: '#DBEAFE',
                                                                            color: '#2563EB',
                                                                            fontSize: '0.875rem',
                                                                            fontWeight: 600
                                                                        }}
                                                                    >
                                                                        {reporterName && reporterName !== 'N/A' ? reporterName.charAt(0).toUpperCase() : 'U'}
                                                                    </Avatar>
                                                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                                                        {reporterName || 'N/A'}
                                                                    </Typography>
                                                                </Box>
                                                            </TableCell>
                                                        );
                                                    }

                                                    if (column.id === 'incidentCategory') {
                                                        const formattedCategory = formatCategoryLabel(incident.incidentCategory);
                                                        return (
                                                            <TableCell key={column.id}>
                                                                <Tooltip title={incident.incidentCategory || ''}>
                                                                    <Typography variant="body2">
                                                                        {formattedCategory || '-'}
                                                                    </Typography>
                                                                </Tooltip>
                                                            </TableCell>
                                                        );
                                                    }

                                                    if (column.id === 'incidentType') {
                                                        const formattedType = formatIncidentTypeLabel(incident.incidentType);
                                                        return (
                                                            <TableCell key={column.id}>
                                                                {formattedType || '-'}
                                                            </TableCell>
                                                        );
                                                    }

                                                    let value = incident[column.id];

                                                    if (column.id.includes('.')) {
                                                        const parts = column.id.split('.');
                                                        value = parts.reduce((obj, part) => obj?.[part], incident);
                                                    }

                                                    const displayValue = safeRender(value, column.id);

                                                    return (
                                                        <TableCell key={column.id}>
                                                            {displayValue}
                                                        </TableCell>
                                                    );
                                                })}
                                            </TableRow>
                                        );
                                    })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TablePagination
                        rowsPerPageOptions={[10, 25, 50, 100]}
                        component="div"
                        count={filteredIncidents.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={(e, newPage) => setPage(newPage)}
                        onRowsPerPageChange={(e) => {
                            setRowsPerPage(parseInt(e.target.value, 10));
                            setPage(0);
                        }}
                    />
                </Paper>

                {/* Filter Customization Dialog */}
                <Dialog
                    open={filterDialogOpen}
                    onClose={handleCloseFilterDialog}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">Customize Filters</Typography>
                            <Button
                                onClick={() => {
                                    setTempFilters(AVAILABLE_FILTERS.map(f => ({ ...f, active: true })));
                                }}
                                size="small"
                            >
                                Select All
                            </Button>
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                            Drag to reorder, toggle to enable/disable filters
                        </Typography>
                        <DragDropContext onDragEnd={handleFilterDragEnd}>
                            <Droppable droppableId="filters">
                                {(provided) => (
                                    <List {...provided.droppableProps} ref={provided.innerRef}>
                                        {tempFilters.map((filter, index) => (
                                            <Draggable key={filter.id} draggableId={filter.id} index={index}>
                                                {(provided) => (
                                                    <ListItem
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        divider
                                                    >
                                                        <DragIndicatorIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                                        <ListItemText
                                                            primary={
                                                                <Box display="flex" alignItems="center" gap={1}>
                                                                    <span>{filter.icon}</span>
                                                                    <span>{filter.label}</span>
                                                                    <Chip
                                                                        size="small"
                                                                        label={filter.type}
                                                                        sx={{ ml: 1, height: 20, fontSize: '0.7rem' }}
                                                                    />
                                                                </Box>
                                                            }
                                                        />
                                                        <ListItemSecondaryAction>
                                                            <Switch
                                                                edge="end"
                                                                checked={filter.active}
                                                                onChange={() => handleToggleFilter(filter.id)}
                                                            />
                                                        </ListItemSecondaryAction>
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
                        <Button onClick={handleCloseFilterDialog}>Cancel</Button>
                        <Button onClick={handleSaveFilters} variant="contained" color="primary">
                            Save
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Column Customization Dialog */}
                <Dialog
                    open={columnDialogOpen}
                    onClose={handleCloseColumnDialog}
                    maxWidth="sm"
                    fullWidth
                >
                    <DialogTitle>
                        <Box display="flex" alignItems="center" justifyContent="space-between">
                            <Typography variant="h6">Customize Columns</Typography>
                            <Button onClick={handleResetColumns} size="small">
                                Reset to Default
                            </Button>
                        </Box>
                    </DialogTitle>
                    <DialogContent>
                        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                            Drag to reorder, toggle to show/hide columns
                        </Typography>
                        <DragDropContext onDragEnd={handleDragEnd}>
                            <Droppable droppableId="columns">
                                {(provided) => (
                                    <List {...provided.droppableProps} ref={provided.innerRef}>
                                        {tempColumns.filter(col => col.id !== 'select').map((column, index) => (
                                            <Draggable key={column.id} draggableId={column.id} index={index}>
                                                {(provided) => (
                                                    <ListItem
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        divider
                                                    >
                                                        <DragIndicatorIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                                        <ListItemText primary={column.label} />
                                                        <ListItemSecondaryAction>
                                                            <Switch
                                                                edge="end"
                                                                checked={column.visible}
                                                                onChange={() => handleToggleColumn(column.id)}
                                                            />
                                                        </ListItemSecondaryAction>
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
                        <Button onClick={handleCloseColumnDialog}>Cancel</Button>
                        <Button onClick={handleSaveColumns} variant="contained" color="primary">
                            Save
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Export Dialog */}
                <Dialog open={exportDialogOpen} onClose={() => setExportDialogOpen(false)}>
                    <DialogTitle>Export Report</DialogTitle>
                    <DialogContent>
                        <Box sx={{ minWidth: 300, mt: 1 }}>
                            <Typography variant="body2" gutterBottom>
                                {selectedIncidents.length > 0
                                    ? `Exporting ${selectedIncidents.length} selected records`
                                    : `Exporting ${filteredIncidents.length} records (all filtered)`}
                            </Typography>
                            <FormControl fullWidth sx={{ mt: 2 }}>
                                <FormLabel>Format</FormLabel>
                                <RadioGroup
                                    value={exportFormat}
                                    onChange={(e) => setExportFormat(e.target.value)}
                                >
                                    <FormControlLabel value="excel" control={<Radio />} label="Excel (.xlsx)" />
                                    <FormControlLabel value="pdf" control={<Radio />} label="PDF (.pdf)" />
                                    <FormControlLabel value="csv" control={<Radio />} label="CSV (.csv)" />
                                </RadioGroup>
                            </FormControl>
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setExportDialogOpen(false)}>Cancel</Button>
                        <Button
                            onClick={handleExport}
                            variant="contained"
                            color="primary"
                            disabled={exportLoading}
                        >
                            {exportLoading ? <CircularProgress size={24} /> : 'Export'}
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Print Dialog */}
                <Dialog open={printDialogOpen} onClose={() => setPrintDialogOpen(false)}>
                    <DialogTitle>Print Options</DialogTitle>
                    <DialogContent>
                        <Box sx={{ minWidth: 300, mt: 1 }}>
                            <FormGroup>
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={printOptions.includeFilters}
                                            onChange={(e) => setPrintOptions({ ...printOptions, includeFilters: e.target.checked })}
                                        />
                                    }
                                    label="Include active filters in print"
                                />
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={printOptions.includeSummary}
                                            onChange={(e) => setPrintOptions({ ...printOptions, includeSummary: e.target.checked })}
                                        />
                                    }
                                    label="Include summary section"
                                />
                            </FormGroup>

                            <FormControl fullWidth sx={{ mt: 2 }}>
                                <InputLabel>Page Size</InputLabel>
                                <Select
                                    value={printOptions.pageSize}
                                    onChange={(e) => setPrintOptions({ ...printOptions, pageSize: e.target.value })}
                                    label="Page Size"
                                >
                                    <MenuItem value="A4">A4</MenuItem>
                                    <MenuItem value="letter">Letter</MenuItem>
                                    <MenuItem value="legal">Legal</MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl fullWidth sx={{ mt: 2 }}>
                                <InputLabel>Orientation</InputLabel>
                                <Select
                                    value={printOptions.orientation}
                                    onChange={(e) => setPrintOptions({ ...printOptions, orientation: e.target.value })}
                                    label="Orientation"
                                >
                                    <MenuItem value="portrait">Portrait</MenuItem>
                                    <MenuItem value="landscape">Landscape</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>
                    </DialogContent>
                    <DialogActions>
                        <Button onClick={() => setPrintDialogOpen(false)}>Cancel</Button>
                        <Button
                            onClick={() => {
                                setPrintDialogOpen(false);
                                handlePrint();
                            }}
                            variant="contained"
                            color="primary"
                        >
                            Print
                        </Button>
                    </DialogActions>
                </Dialog>

                {/* Hidden print content - FIXED VERSION */}
                <Box sx={{ display: 'none' }}>
                    <div ref={printRef}>
                        <Box sx={{ p: 3 }}>
                            <Typography variant="h4" gutterBottom align="center">
                                Incident Report
                            </Typography>
                            <Typography variant="subtitle1" gutterBottom align="center">
                                Generated: {new Date().toLocaleString()}
                            </Typography>

                            {printOptions.includeSummary && (
                                <Box sx={{ my: 3 }}>
                                    <Typography variant="h6">Summary</Typography>
                                    <Typography>Total Records: {filteredIncidents.length}</Typography>
                                    {selectedIncidents.length > 0 && (
                                        <Typography>Selected Records: {selectedIncidents.length}</Typography>
                                    )}
                                </Box>
                            )}

                            {printOptions.includeFilters && Object.keys(filters).length > 0 && (
                                <Box sx={{ my: 3 }}>
                                    <Typography variant="h6">Active Filters</Typography>
                                    {Object.keys(filters).map(key => (
                                        <Typography key={key}>
                                            {key}: {JSON.stringify(filters[key])}
                                        </Typography>
                                    ))}
                                </Box>
                            )}

                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr>
                                        {columns.filter(col => col.visible && col.id !== 'select').map(col => (
                                            <th key={col.id} style={{ border: '1px solid #ddd', padding: '8px', backgroundColor: '#4CAF50', color: 'white' }}>
                                                {col.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {(selectedIncidents.length > 0
                                        ? incidents.filter(inc => selectedIncidents.includes(inc._id))
                                        : filteredIncidents
                                    ).map((incident) => (
                                        <tr key={incident._id}>
                                            {columns.filter(col => col.visible && col.id !== 'select').map(col => {
                                                let value = incident[col.id];

                                                if (col.id.includes('.')) {
                                                    const parts = col.id.split('.');
                                                    value = parts.reduce((obj, part) => obj?.[part], incident);
                                                }

                                                // Format reportDate for print
                                                if (col.id === 'reportDate') {
                                                    if (value) {
                                                        const date = new Date(value);
                                                        value = !isNaN(date.getTime()) ? date.toLocaleDateString() : '-';
                                                    } else {
                                                        value = '-';
                                                    }
                                                } else if (col.id === 'incidentCategory') {
                                                    value = formatCategoryLabel(value);
                                                } else if (col.id === 'incidentType') {
                                                    value = formatIncidentTypeLabel(value);
                                                } else {
                                                    const displayValue = safeRender(value, col.id);
                                                    value = displayValue;
                                                }

                                                return (
                                                    <td key={col.id} style={{ border: '1px solid #ddd', padding: '8px' }}>
                                                        {value}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </Box>
                    </div>
                </Box>
            </Box>
        </LocalizationProvider>
    );
};

export default IncidentReport;