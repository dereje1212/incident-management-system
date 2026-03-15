

import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Typography,
    Paper,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Button,
    IconButton,
    Chip,
    TextField,
    Snackbar,
    Alert,
    CircularProgress,
    TablePagination,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    Grid,
    Card,
    CardContent,
    Stack,
    Tooltip,
    Avatar,
    Collapse,
    Menu,
    Divider,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Checkbox,
} from "@mui/material";
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Clear as ClearIcon,
    KeyboardArrowDown as KeyboardArrowDownIcon,
    KeyboardArrowUp as KeyboardArrowUpIcon,
    PlayArrow as WorkflowIcon,
    ArrowDropDown as ArrowDropDownIcon,
    CheckCircle as CheckCircleIcon,
    Cancel as CancelIcon,
    Refresh as RefreshIcon,
    FilterList as FilterIcon,
    MoreVert as MoreVertIcon,
    Assignment as AssignmentIcon,
    Send as SendIcon,
    PlayArrow as PlayArrowIcon
} from "@mui/icons-material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import api from "../services/api";



const INCIDENT_TYPES = {
    MANMADE: "manmade",
    ACCIDENT: "accident"
};

const INCIDENT_CATEGORIES = {
    PHYSICAL_SECURITY: "physical_security",
    PERSONNEL_SECURITY: "personnel_internal_security",
    CYBER_SECURITY: "information_cyber_security",
    EMERGENCY_SAFETY: "emergency_safety",
    ASSET_SECURITY: "asset_logistics_security"
};

const DAMAGE_TYPES = {
    PERSON: "person",
    PROPERTY: "property",
    FINANCIAL: "financial",
    BRAND: "brand"
};

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100];

// Color constants
const COLORS = {
    primary: { main: '#2563EB', light: '#DBEAFE' },
    warning: { main: '#B45309', light: '#FEF3C7' },
    error: { main: '#DC2626', light: '#FEE2E2' },
    secondary: { main: '#4F46E5', light: '#E0E7FF' },
    success: { main: '#059669', light: '#D1FAE5' },
    info: { main: '#0891B2', light: '#CFFAFE' },
    gray: { main: '#6B7280', light: '#F3F4F6' }
};

// Status colors (for the chip)
const STATUS_COLORS = {
    'Draft': { color: '#6B7280', bgColor: '#F3F4F6' },
    'Submit': { color: '#2563EB', bgColor: '#DBEAFE' },
    'Review': { color: '#B45309', bgColor: '#FEF3C7' },
    'Reviewed': { color: '#059669', bgColor: '#D1FAE5' },
    'Approved': { color: '#059669', bgColor: '#D1FAE5' },
    'Rejected': { color: '#DC2626', bgColor: '#FEE2E2' },
    'Closed': { color: '#4B5563', bgColor: '#F3F4F6' }
};

// ============================================
// HELPER FUNCTIONS
// ============================================
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
};

const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

const formatTime = (timeString) => timeString || 'N/A';

const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'N/A';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'ETB',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
};

const formatIncidentCategory = (category) => {
    if (!category) return 'N/A';
    return category
        .replace(/_/g, ' ')
        .replace(/\b\w/g, l => l.toUpperCase());
};


/**
 * Status Chip - Shows the current status
 */
const StatusChip = ({ status }) => {
    const statusConfig = STATUS_COLORS[status] || { color: '#6B7280', bgColor: '#F3F4F6' };
    return (
        <Chip
            label={status || 'Draft'}
            size="small"
            sx={{
                backgroundColor: statusConfig.bgColor,
                color: statusConfig.color,
                fontWeight: 600,
                fontSize: '0.75rem',
                height: 24,
                '& .MuiChip-label': { px: 1.5 }
            }}
        />
    );
};

/**
 * Incident Type Chip
 */
const IncidentTypeChip = ({ type }) => {
    if (type === INCIDENT_TYPES.MANMADE) {
        return (
            <Chip
                label="Manmade"
                size="small"
                sx={{
                    backgroundColor: COLORS.error.light,
                    color: COLORS.error.main,
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: 24
                }}
            />
        );
    }
    if (type === INCIDENT_TYPES.ACCIDENT) {
        return (
            <Chip
                label="Accident"
                size="small"
                sx={{
                    backgroundColor: COLORS.primary.light,
                    color: COLORS.primary.main,
                    fontWeight: 600,
                    fontSize: '0.75rem',
                    height: 24
                }}
            />
        );
    }
    return (
        <Chip
            label="N/A"
            size="small"
            sx={{
                backgroundColor: COLORS.gray.light,
                color: COLORS.gray.main,
                fontSize: '0.75rem',
                height: 24
            }}
        />
    );
};

/**
 * Quick Stats Card
 */
const QuickStatsCard = ({ title, value, color = "primary", icon, trend, trendValue }) => {
    const selectedColor = COLORS[color] || COLORS.primary;

    return (
        <Card
            elevation={0}
            sx={{
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                transition: 'all 0.2s',
                '&:hover': {
                    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                    borderColor: selectedColor.main
                }
            }}
        >
            <CardContent sx={{ p: 3 }}>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                        <Typography color="textSecondary" variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                            {title}
                        </Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700, color: selectedColor.main }}>
                            {value}
                        </Typography>
                        {trend && (
                            <Box display="flex" alignItems="center" gap={0.5} sx={{ mt: 1 }}>
                                <Typography variant="caption" color={trend === 'up' ? COLORS.success.main : COLORS.error.main}>
                                    {trend === 'up' ? '↑' : '↓'} {trendValue}%
                                </Typography>
                                <Typography variant="caption" color="textSecondary">
                                    vs last month
                                </Typography>
                            </Box>
                        )}
                    </Box>
                    <Avatar
                        sx={{
                            bgcolor: selectedColor.light,
                            color: selectedColor.main,
                            width: 48,
                            height: 48
                        }}
                    >
                        {icon}
                    </Avatar>
                </Box>
            </CardContent>
        </Card>
    );
};

/**
 * Empty State Component
 */
const EmptyState = ({ onNavigate }) => (
    <TableRow>
        <TableCell colSpan={11} align="center" sx={{ py: 8 }}>
            <WorkflowIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
            <Typography variant="h6" color="textSecondary" gutterBottom sx={{ fontWeight: 500 }}>
                No incidents found
            </Typography>
            <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
                Try adjusting your filters or create a new incident
            </Typography>
            <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={onNavigate}
                size="large"
                sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    px: 4,
                    py: 1.2,
                    backgroundColor: COLORS.primary.main,
                    '&:hover': { backgroundColor: '#1E4BB3' }
                }}
            >
                New Incident
            </Button>
        </TableCell>
    </TableRow>
);

// ============================================
// CUSTOM HOOK FOR WORKFLOW PERMISSIONS
// ============================================
const useWorkflowPermissions = () => {
    const [workflowDefinitions, setWorkflowDefinitions] = useState({});
    const [userRole, setUserRole] = useState(null);
    const [userRoleId, setUserRoleId] = useState(null);
    const [userId, setUserId] = useState(null);

    // Load user info on mount
    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                setUserRole(user?.role?.name || user?.role);
                setUserRoleId(user?.role?._id);
                setUserId(user?._id);
            } catch (e) {
                console.error('Error parsing user:', e);
            }
        }
    }, []);

    const fetchWorkflowDefinition = useCallback(async (workflowDefId) => {
        if (!workflowDefId) return null;
        
        if (workflowDefinitions[workflowDefId]) {
            return workflowDefinitions[workflowDefId];
        }
        
        try {
            const response = await api.get(`/workflow/definitions/${workflowDefId}`);
            setWorkflowDefinitions(prev => ({
                ...prev,
                [workflowDefId]: response.data
            }));
            return response.data;
        } catch (error) {
            console.error('Error fetching workflow definition:', error);
            return null;
        }
    }, [workflowDefinitions]);

    const canEdit = useCallback(async (incident) => {
        // Admin can always edit
        if (userRole?.toLowerCase() === 'admin') return true;
        
        // Don't allow editing completed incidents
        if (incident.completed || incident.workflow_state === 'Closed') return false;
        
        // If no workflow definition, check based on status
        if (!incident.workflow_definition) {
            return incident.status === 'Draft';
        }
        
        // Fetch workflow definition
        const workflowDef = await fetchWorkflowDefinition(incident.workflow_definition);
        if (!workflowDef) return false;
        
        // Find current state in workflow
        const currentState = workflowDef.states.find(s => s.state === incident.workflow_state);
        
        // If state has allow_edit restriction
        if (currentState?.allow_edit) {
            const allowedRoleId = currentState.allow_edit._id || currentState.allow_edit;
            return userRoleId === allowedRoleId;
        }
        
        // No restriction - allow edit
        return true;
    }, [userRole, userRoleId, fetchWorkflowDefinition]);

    const canDelete = useCallback(async (incident) => {
        // Admin can always delete
        if (userRole?.toLowerCase() === 'admin') return true;
        
        // Don't allow deleting completed incidents
        if (incident.completed || incident.workflow_state === 'Closed') return false;
        
        // If no workflow definition, only reporter can delete draft
        if (!incident.workflow_definition) {
            return incident.reportedBy?._id === userId && incident.status === 'Draft';
        }
        
        // Fetch workflow definition
        const workflowDef = await fetchWorkflowDefinition(incident.workflow_definition);
        if (!workflowDef) return false;
        
        // Find current state in workflow
        const currentState = workflowDef.states.find(s => s.state === incident.workflow_state);
        
        // If state has allow_edit restriction, use that for delete too
        if (currentState?.allow_edit) {
            const allowedRoleId = currentState.allow_edit._id || currentState.allow_edit;
            return userRoleId === allowedRoleId;
        }
        
        // No restriction - but still check if user is reporter
        return incident.reportedBy?._id === userId;
    }, [userRole, userRoleId, userId, fetchWorkflowDefinition]);

    const getBulkActionPermissions = useCallback(async (selectedIncidents) => {
        if (selectedIncidents.length === 0) return { allowed: false, reason: 'No incidents selected' };
        
        // Admin can always perform bulk actions
        if (userRole?.toLowerCase() === 'admin') return { allowed: true };
        
        // Check each incident for edit permission
        const permissionResults = await Promise.all(
            selectedIncidents.map(async (incident) => {
                const editPermission = await canEdit(incident);
                return editPermission;
            })
        );
        
        const allAllowed = permissionResults.every(result => result === true);
        
        if (!allAllowed) {
            return { 
                allowed: false, 
                reason: 'Some selected incidents cannot be edited due to workflow restrictions' 
            };
        }
        
        return { allowed: true };
    }, [userRole, canEdit]);

    return { canEdit, canDelete, getBulkActionPermissions, userRole };
};

// ============================================
// MAIN COMPONENT
// ============================================
const IncidentList = () => {
    const navigate = useNavigate();
    const { canEdit, canDelete, getBulkActionPermissions, userRole } = useWorkflowPermissions();

    // ============================================
    // STATE MANAGEMENT
    // ============================================
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedRow, setExpandedRow] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [rowPermissions, setRowPermissions] = useState({});

    // Bulk Actions
    const [bulkActionMenuAnchor, setBulkActionMenuAnchor] = useState(null);
    const [bulkActions, setBulkActions] = useState([]);
    const [bulkActionDialog, setBulkActionDialog] = useState(false);
    const [selectedBulkAction, setSelectedBulkAction] = useState(null);
    const [processingBulk, setProcessingBulk] = useState(false);
    const [loadingBulkActions, setLoadingBulkActions] = useState(false);
    const [bulkPermissionMessage, setBulkPermissionMessage] = useState('');

    // Individual Actions
    const [individualActionMenuAnchor, setIndividualActionMenuAnchor] = useState(null);
    const [selectedIncidentForAction, setSelectedIncidentForAction] = useState(null);
    const [individualActions, setIndividualActions] = useState([]);
    const [loadingIndividualActions, setLoadingIndividualActions] = useState(false);
    
    // Action Dialog
    const [actionDialogOpen, setActionDialogOpen] = useState(false);
    const [selectedAction, setSelectedAction] = useState(null);

    // Search and Filters
    const [search, setSearch] = useState("");
    const [filters, setFilters] = useState({
        status: "",
        incidentType: "",
        incidentCategory: ""
    });
    const [filterMenuOpen, setFilterMenuOpen] = useState(false);
    const [filterAnchorEl, setFilterAnchorEl] = useState(null);

    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalCount, setTotalCount] = useState(0);

    // Alert
    const [alert, setAlert] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    // Lookup Data
    const [lookupData, setLookupData] = useState({
        organizations: [],
        sectors: [],
        regions: [],
        subCities: [],
        districts: [],
        towns: []
    });

    // ============================================
    // DERIVED DATA
    // ============================================
    const stats = useMemo(() => {
        const statusCounts = incidents.reduce((acc, incident) => {
            const status = incident.status || 'Draft';
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        return {
            total: totalCount,
            draft: statusCounts['Draft'] || 0,
            submit: statusCounts['Submit'] || 0,
            review: statusCounts['Review'] || 0,
            reviewed: statusCounts['Reviewed'] || 0,
            approved: statusCounts['Approved'] || 0,
            rejected: statusCounts['Rejected'] || 0,
            closed: statusCounts['Closed'] || 0,
            manmade: incidents.filter(i => i.incidentType === INCIDENT_TYPES.MANMADE).length,
            accidents: incidents.filter(i => i.incidentType === INCIDENT_TYPES.ACCIDENT).length
        };
    }, [incidents, totalCount]);

    const isAllSelected = useMemo(() => {
        return incidents.length > 0 && selectedRows.length === incidents.length;
    }, [incidents, selectedRows]);

    const isSomeSelected = useMemo(() => {
        return selectedRows.length > 0 && selectedRows.length < incidents.length;
    }, [incidents, selectedRows]);

    // ============================================
    // HELPER FUNCTIONS
    // ============================================
    const showAlert = useCallback((message, severity = "success") => {
        setAlert({ open: true, message, severity });
    }, []);

    const handleCloseAlert = useCallback(() => {
        setAlert(prev => ({ ...prev, open: false }));
    }, []);

    const getLookupName = useCallback((id, type) => {
        if (!id) return 'N/A';
        const item = lookupData[type]?.find(item => item._id?.toString() === id?.toString());
        return item?.name || 'N/A';
    }, [lookupData]);

    const getDamageTypes = useCallback((damageInflicted) => {
        if (!damageInflicted?.length) return 'None';
        const damageMap = {
            [DAMAGE_TYPES.PERSON]: 'Person',
            [DAMAGE_TYPES.PROPERTY]: 'Property',
            [DAMAGE_TYPES.FINANCIAL]: 'Financial',
            [DAMAGE_TYPES.BRAND]: 'Brand'
        };
        return damageInflicted.map(d => damageMap[d] || d).join(', ');
    }, []);

    const getActionsTaken = useCallback((actionsTaken) => {
        if (!actionsTaken?.length) return 'None';
        const actionMap = {
            legal: 'Legal',
            administrative: 'Administrative',
            none: 'None'
        };
        return actionsTaken.map(a => actionMap[a] || a).join(', ');
    }, []);

    // ============================================
    // LOAD PERMISSIONS FOR INCIDENTS
    // ============================================
    const loadPermissionsForIncidents = useCallback(async (incidentsList) => {
        const permissions = {};
        await Promise.all(
            incidentsList.map(async (incident) => {
                const [edit, del] = await Promise.all([
                    canEdit(incident),
                    canDelete(incident)
                ]);
                permissions[incident._id] = { canEdit: edit, canDelete: del };
            })
        );
        setRowPermissions(permissions);
    }, [canEdit, canDelete]);

    // ============================================
    // WORKFLOW ACTIONS
    // ============================================
    const fetchWorkflowActions = useCallback(async (incidentId) => {
        try {
            const response = await api.get(
                `/workflow/documents/Incident/${incidentId}/actions`
            );
            return response.data.availableActions || [];
        } catch (error) {
            console.error('Error fetching actions:', error);
            return [];
        }
    }, []);

    const fetchBulkWorkflowActions = useCallback(async () => {
        if (selectedRows.length === 0) return;
        
        try {
            setLoadingBulkActions(true);
            setBulkPermissionMessage('');
            
            // Check bulk action permissions
            const selectedIncidents = incidents.filter(inc => selectedRows.includes(inc._id));
            const permissionCheck = await getBulkActionPermissions(selectedIncidents);
            
            if (!permissionCheck.allowed) {
                setBulkPermissionMessage(permissionCheck.reason);
                setBulkActions([]);
                setLoadingBulkActions(false);
                return;
            }
            
            // Use the first selected incident to get available actions
            const actions = await fetchWorkflowActions(selectedRows[0]);
            setBulkActions(actions);
        } catch (error) {
            console.error('Error fetching bulk workflow actions:', error);
        } finally {
            setLoadingBulkActions(false);
        }
    }, [selectedRows, incidents, getBulkActionPermissions, fetchWorkflowActions]);

    // ============================================
    // INDIVIDUAL ACTION HANDLERS
    // ============================================
    const handleIndividualActionMenuOpen = async (event, incident) => {
        event.stopPropagation();
        setSelectedIncidentForAction(incident);
        setIndividualActionMenuAnchor(event.currentTarget);
        
        try {
            setLoadingIndividualActions(true);
            const actions = await fetchWorkflowActions(incident._id);
            setIndividualActions(actions);
        } catch (error) {
            console.error('Error fetching workflow actions:', error);
        } finally {
            setLoadingIndividualActions(false);
        }
    };

    const handleIndividualActionMenuClose = () => {
        setIndividualActionMenuAnchor(null);
        setIndividualActions([]);
    };

    const handleIndividualActionSelect = (action) => {
        handleIndividualActionMenuClose();
        setSelectedAction(action);
        setActionDialogOpen(true);
    };

    const handleIndividualActionConfirm = async () => {
        if (!selectedIncidentForAction || !selectedAction) return;

        try {
            setLoadingIndividualActions(true);
            await api.post(
                `/workflow/documents/Incident/${selectedIncidentForAction._id}/actions/${selectedAction.action}`
            );

            setActionDialogOpen(false);
            setSelectedAction(null);
            setSelectedIncidentForAction(null);
            showAlert(`Status updated to ${selectedAction.next_state}`, 'success');
            fetchIncidents(); // Refresh to show updated status

        } catch (error) {
            showAlert(error.response?.data?.message || 'Failed to perform action', 'error');
        } finally {
            setLoadingIndividualActions(false);
        }
    };

    // ============================================
    // BULK ACTION HANDLERS
    // ============================================
    const handleBulkActionMenuOpen = (event) => {
        setBulkActionMenuAnchor(event.currentTarget);
        fetchBulkWorkflowActions();
    };

    const handleBulkActionMenuClose = () => {
        setBulkActionMenuAnchor(null);
        setBulkActions([]);
        setBulkPermissionMessage('');
    };

    const handleBulkActionSelect = (action) => {
        handleBulkActionMenuClose();
        setSelectedBulkAction(action);
        setBulkActionDialog(true);
    };

    const handleBulkActionConfirm = async () => {
        if (selectedRows.length === 0 || !selectedBulkAction) return;

        setProcessingBulk(true);
        let successCount = 0;
        let errorCount = 0;

        for (const incidentId of selectedRows) {
            try {
                await api.post(
                    `/workflow/documents/Incident/${incidentId}/actions/${selectedBulkAction.action}`
                );
                successCount++;
            } catch (error) {
                console.error(`Error processing incident ${incidentId}:`, error);
                errorCount++;
            }
        }

        setBulkActionDialog(false);
        setSelectedBulkAction(null);
        setSelectedRows([]);

        showAlert(
            `Bulk action completed: ${successCount} successful, ${errorCount} failed`,
            errorCount > 0 ? 'warning' : 'success'
        );

        fetchIncidents();
        setProcessingBulk(false);
    };

    // ============================================
    // SELECTION HANDLERS
    // ============================================
    const handleSelectAll = (event) => {
        if (event.target.checked) {
            setSelectedRows(incidents.map(inc => inc._id));
        } else {
            setSelectedRows([]);
        }
    };

    const handleSelectRow = (id) => {
        setSelectedRows(prev =>
            prev.includes(id)
                ? prev.filter(rowId => rowId !== id)
                : [...prev, id]
        );
    };

    // ============================================
    // FILTER HANDLERS
    // ============================================
    const handleFilterMenuOpen = (event) => {
        setFilterAnchorEl(event.currentTarget);
        setFilterMenuOpen(true);
    };

    const handleFilterMenuClose = () => {
        setFilterAnchorEl(null);
        setFilterMenuOpen(false);
    };

    const handleFilterChange = (filterName, value) => {
        setFilters(prev => ({ ...prev, [filterName]: value }));
        setPage(0);
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setPage(0);
    };

    const handleClearFilters = () => {
        setFilters({
            status: "",
            incidentType: "",
            incidentCategory: ""
        });
        setSearch("");
        setPage(0);
        handleFilterMenuClose();
    };

    // ============================================
    // ROW EXPAND HANDLER
    // ============================================
    const handleToggleRow = (id) => {
        setExpandedRow(prev => prev === id ? null : id);
    };

    // ============================================
    // DATA FETCHING
    // ============================================
    const loadLookupData = useCallback(async () => {
        try {
            const endpoints = {
                organizations: '/lookups/organizations',
                sectors: '/lookups/sectors',
                regions: '/lookups/regions',
                subCities: '/lookups/subcities',
                districts: '/lookups/districts',
                towns: '/lookups/towns'
            };

            const responses = await Promise.all(
                Object.entries(endpoints).map(([key, url]) =>
                    api.get(url).then(res => [key, res.data.data || []])
                )
            );

            const newLookupData = Object.fromEntries(responses);
            setLookupData(newLookupData);

        } catch (error) {
            console.error("Failed to load lookup data:", error);
        }
    }, []);

    const fetchIncidents = useCallback(async () => {
        try {
            setLoading(true);

            const params = new URLSearchParams({
                page: page + 1,
                limit: rowsPerPage,
                search: search || "",
                ...(filters.status && { status: filters.status }),
                ...(filters.incidentType && { incidentType: filters.incidentType }),
                ...(filters.incidentCategory && { incidentCategory: filters.incidentCategory }),
                _cacheBuster: Date.now()
            });

            const response = await api.get(`/incidents?${params}`);

            const incidentsData = response.data?.incidents || [];
            setIncidents(incidentsData);
            setTotalCount(response.data?.pagination?.total || 0);
            setSelectedRows([]);
            
            // Load permissions for incidents
            await loadPermissionsForIncidents(incidentsData);

        } catch (error) {
            console.error("Failed to fetch incidents:", error);
            showAlert(
                error.response?.data?.error || "Failed to load incidents",
                "error"
            );
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, search, filters, showAlert, loadPermissionsForIncidents]);

    // ============================================
    // EFFECTS
    // ============================================
    useEffect(() => {
        loadLookupData();
    }, [loadLookupData]);

    useEffect(() => {
        fetchIncidents();
    }, [fetchIncidents]);

    // ============================================
    // CRUD HANDLERS
    // ============================================
    const handleDelete = useCallback(async (id) => {
        if (!window.confirm("Are you sure you want to delete this incident?")) {
            return;
        }

        try {
            await api.delete(`/incidents/${id}`);
            setIncidents(prev => prev.filter(inc => inc._id !== id));
            showAlert("Incident deleted successfully");

        } catch (error) {
            showAlert(
                error.response?.data?.error || error.message || "Delete failed",
                "error"
            );
        }
    }, [showAlert]);

    const handleNavigateToNew = () => {
        navigate("/incidents/new");
    };

    const handleNavigateToEdit = (id) => {
        navigate(`/incidents/${id}/edit`);
    };

    const handleRefresh = () => {
        fetchIncidents();
    };

    // ============================================
    // RENDER METHODS
    // ============================================
    const renderHeader = () => (
        <Paper
            elevation={0}
            sx={{
                p: 3,
                mb: 3,
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                bgcolor: 'background.paper'
            }}
        >
            <Box display="flex" justifyContent="space-between" alignItems="center">
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}>
                        Incidents
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                        {totalCount} total • {selectedRows.length} selected
                    </Typography>
                </Box>

                <Box display="flex" gap={1.5}>
                    <Button
                        variant="outlined"
                        startIcon={<FilterIcon />}
                        onClick={handleFilterMenuOpen}
                        sx={{
                            textTransform: 'none',
                            borderRadius: 2,
                            borderColor: 'divider',
                            color: 'text.primary',
                            '&:hover': { borderColor: COLORS.primary.main }
                        }}
                    >
                        Filter
                    </Button>

                    <Tooltip title={bulkPermissionMessage || ''}>
                        <span>
                            <Button
                                variant="contained"
                                startIcon={<WorkflowIcon />}
                                endIcon={<ArrowDropDownIcon />}
                                onClick={handleBulkActionMenuOpen}
                                disabled={selectedRows.length === 0 || loadingBulkActions}
                                sx={{
                                    textTransform: 'none',
                                    borderRadius: 2,
                                    px: 3,
                                    backgroundColor: bulkPermissionMessage ? COLORS.warning.main : COLORS.primary.main,
                                    boxShadow: 'none',
                                    '&:hover': { 
                                        backgroundColor: bulkPermissionMessage ? '#B45309' : '#1E4BB3', 
                                        boxShadow: 'none' 
                                    },
                                    '&:disabled': { backgroundColor: COLORS.gray.light }
                                }}
                            >
                                {loadingBulkActions ? (
                                    <CircularProgress size={20} color="inherit" />
                                ) : (
                                    `Bulk Actions (${selectedRows.length})`
                                )}
                            </Button>
                        </span>
                    </Tooltip>

                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={handleNavigateToNew}
                        sx={{
                            textTransform: 'none',
                            borderRadius: 2,
                            px: 3,
                            backgroundColor: COLORS.success.main,
                            boxShadow: 'none',
                            '&:hover': { backgroundColor: '#047857', boxShadow: 'none' }
                        }}
                    >
                        New Incident
                    </Button>

                    <IconButton
                        onClick={handleRefresh}
                        sx={{
                            border: '1px solid',
                            borderColor: 'divider',
                            borderRadius: 2
                        }}
                    >
                        <RefreshIcon />
                    </IconButton>
                </Box>
            </Box>

            {/* Quick Stats */}
            <Grid container spacing={2} sx={{ mt: 2 }}>
                <Grid item xs={12} sm={6} md={2.4}>
                    <QuickStatsCard 
                        title="Total" 
                        value={stats.total} 
                        color="primary"
                        icon={<WorkflowIcon />}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                    <QuickStatsCard 
                        title="Draft" 
                        value={stats.draft} 
                        color="gray"
                        icon={<EditIcon />}
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={2.4}>
                    <QuickStatsCard 
                        title="Accidents" 
                        value={stats.accidents} 
                        color="info"
                        icon={<SendIcon />}
                    />
                </Grid>

                <Grid item xs={12} sm={6} md={2.4}>
                    <QuickStatsCard 
                        title="Manmade" 
                        value={stats.manmade} 
                        color="error"
                        icon={<CancelIcon />}
                    />
                </Grid>
            </Grid>
        </Paper>
    );

    const renderFilterMenu = () => (
        <Menu
            anchorEl={filterAnchorEl}
            open={filterMenuOpen}
            onClose={handleFilterMenuClose}
            PaperProps={{
                sx: {
                    minWidth: 320,
                    p: 2,
                    borderRadius: 2,
                    mt: 1
                }
            }}
        >
            <Typography variant="subtitle2" sx={{ px: 2, py: 1, fontWeight: 600 }}>
                Filter Incidents
            </Typography>
            <Divider sx={{ mb: 2 }} />

            <Box sx={{ px: 2, pb: 2 }}>
                <TextField
                    fullWidth
                    placeholder="Search incidents..."
                    value={search}
                    onChange={handleSearchChange}
                    size="small"
                    sx={{ mb: 2 }}
                />

                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                        value={filters.status}
                        label="Status"
                        onChange={(e) => handleFilterChange('status', e.target.value)}
                    >
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value="Draft">Draft</MenuItem>
                        <MenuItem value="Submit">Submit</MenuItem>
                        <MenuItem value="Review">Review</MenuItem>
                        <MenuItem value="Reviewed">Reviewed</MenuItem>
                        <MenuItem value="Approved">Approved</MenuItem>
                        <MenuItem value="Rejected">Rejected</MenuItem>
                        <MenuItem value="Closed">Closed</MenuItem>
                    </Select>
                </FormControl>

                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                    <InputLabel>Incident Type</InputLabel>
                    <Select
                        value={filters.incidentType}
                        label="Incident Type"
                        onChange={(e) => handleFilterChange('incidentType', e.target.value)}
                    >
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value={INCIDENT_TYPES.MANMADE}>Manmade</MenuItem>
                        <MenuItem value={INCIDENT_TYPES.ACCIDENT}>Accident</MenuItem>
                    </Select>
                </FormControl>

                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                    <InputLabel>Category</InputLabel>
                    <Select
                        value={filters.incidentCategory}
                        label="Category"
                        onChange={(e) => handleFilterChange('incidentCategory', e.target.value)}
                    >
                        <MenuItem value="">All</MenuItem>
                        <MenuItem value={INCIDENT_CATEGORIES.PHYSICAL_SECURITY}>Physical Security</MenuItem>
                        <MenuItem value={INCIDENT_CATEGORIES.PERSONNEL_SECURITY}>Personnel Security</MenuItem>
                        <MenuItem value={INCIDENT_CATEGORIES.CYBER_SECURITY}>Cyber Security</MenuItem>
                        <MenuItem value={INCIDENT_CATEGORIES.EMERGENCY_SAFETY}>Emergency & Safety</MenuItem>
                        <MenuItem value={INCIDENT_CATEGORIES.ASSET_SECURITY}>Asset Security</MenuItem>
                    </Select>
                </FormControl>

                <Button
                    fullWidth
                    variant="outlined"
                    onClick={handleClearFilters}
                    startIcon={<ClearIcon />}
                    sx={{ borderRadius: 2, textTransform: 'none' }}
                >
                    Clear Filters
                </Button>
            </Box>
        </Menu>
    );

    const renderTableHeader = () => (
        <TableHead>
            <TableRow sx={{ bgcolor: '#F9FAFB' }}>
                <TableCell padding="checkbox" width="50px">
                    <Checkbox
                        indeterminate={isSomeSelected}
                        checked={isAllSelected}
                        onChange={handleSelectAll}
                        size="small"
                    />
                </TableCell>
                <TableCell padding="checkbox" width="50px" />
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Date & Time</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Type</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Location</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Organization</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Reported By</TableCell>
                <TableCell align="right" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>Actions</TableCell>
            </TableRow>
        </TableHead>
    );

    const renderIncidentRow = (incident) => {
        const isSelected = selectedRows.includes(incident._id);
        const permissions = rowPermissions[incident._id] || { canEdit: false, canDelete: false };

        return (
            <React.Fragment key={incident._id}>
                <TableRow
                    hover
                    selected={isSelected}
                    sx={{
                        '& > *': { borderBottom: 'unset' },
                        bgcolor: expandedRow === incident._id ? 'action.hover' : 'inherit',
                        transition: 'background-color 0.2s',
                        cursor: 'pointer',
                        '&:hover': { bgcolor: 'action.hover' }
                    }}
                    onClick={() => handleToggleRow(incident._id)}
                >
                    <TableCell padding="checkbox" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                            checked={isSelected}
                            onChange={() => handleSelectRow(incident._id)}
                            size="small"
                        />
                    </TableCell>
                    <TableCell padding="checkbox">
                        <IconButton
                            size="small"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleToggleRow(incident._id);
                            }}
                            sx={{ color: 'text.secondary' }}
                        >
                            {expandedRow === incident._id ?
                                <KeyboardArrowUpIcon fontSize="small" /> :
                                <KeyboardArrowDownIcon fontSize="small" />
                            }
                        </IconButton>
                    </TableCell>
                    <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 500 }}>
                            {incident._id.slice(-6).toUpperCase()}
                        </Typography>
                    </TableCell>
                    <TableCell>
                        <Box>
                            <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                {formatDate(incident.reportDate)}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                                {formatTime(incident.reportTime)}
                            </Typography>
                        </Box>
                    </TableCell>
                    <TableCell>
                        <IncidentTypeChip type={incident.incidentType} />
                    </TableCell>
                    <TableCell>
                        <Tooltip title={formatIncidentCategory(incident.incidentCategory)}>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                                {formatIncidentCategory(incident.incidentCategory)}
                            </Typography>
                        </Tooltip>
                    </TableCell>
                    <TableCell>
                        <Tooltip title={
                            `${incident.specificArea || ''} ${getLookupName(incident.region, 'regions')}`.trim()
                        }>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                                {incident.specificArea ||
                                    getLookupName(incident.region, 'regions') ||
                                    'N/A'}
                            </Typography>
                        </Tooltip>
                    </TableCell>
                    <TableCell>
                        {incident.organization?.name || 'N/A'}
                    </TableCell>
                    <TableCell>
                        <StatusChip status={incident.workflow_state || incident.status || 'Draft'} />
                    </TableCell>
                    <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Avatar
                                sx={{
                                    width: 24,
                                    height: 24,
                                    bgcolor: COLORS.primary.light,
                                    color: COLORS.primary.main,
                                    fontSize: '0.75rem'
                                }}
                            >
                                {incident.reportedBy?.firstName?.charAt(0) || 'U'}
                            </Avatar>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 100 }}>
                                {incident.reportedBy
                                    ? `${incident.reportedBy.firstName || ''} ${incident.reportedBy.lastName || ''}`.trim() || 'N/A'
                                    : 'N/A'}
                            </Typography>
                        </Box>
                    </TableCell>
                    <TableCell align="right">
                        <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="View Details">
                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleRow(incident._id);
                                    }}
                                    sx={{ color: COLORS.info.main }}
                                >
                                    <VisibilityIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>

                            {/* EDIT BUTTON - Only show if user has permission */}
                            {permissions.canEdit && (
                                <Tooltip title="Edit">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleNavigateToEdit(incident._id);
                                        }}
                                        
                                        sx={{ color: COLORS.primary.main }}
                                    >
                                        <EditIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}

                            <Tooltip title="Change Status">
                                <IconButton
                                    size="small"
                                    onClick={(e) => handleIndividualActionMenuOpen(e, incident)}
                                    sx={{ color: COLORS.warning.main }}
                                >
                                    <MoreVertIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>

                            {/* DELETE BUTTON - Only show if user has permission */}
                            {permissions.canDelete && (
                                <Tooltip title="Delete">
                                    <IconButton
                                        size="small"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(incident._id);
                                        }}
                                        sx={{ color: COLORS.error.main }}
                                    >
                                        <DeleteIcon fontSize="small" />
                                    </IconButton>
                                </Tooltip>
                            )}
                        </Stack>
                    </TableCell>
                </TableRow>

                <IncidentDetailsRow
                    incident={incident}
                    expanded={expandedRow === incident._id}
                    getLookupName={getLookupName}
                    getDamageTypes={getDamageTypes}
                    getActionsTaken={getActionsTaken}
                    formatCurrency={formatCurrency}
                    formatDateTime={formatDateTime}
                />
            </React.Fragment>
        );
    };

    // ============================================
    // LOADING STATE
    // ============================================
    if (loading && incidents.length === 0) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress size={40} thickness={4} />
                <Typography sx={{ ml: 2 }} variant="body1" color="textSecondary">
                    Loading incidents...
                </Typography>
            </Box>
        );
    }

    // ============================================
    // MAIN RENDER
    // ============================================
    return (
        <Box sx={{ p: 3, bgcolor: '#F9FAFB', minHeight: '100vh' }}>
            {/* Header with Actions */}
            {renderHeader()}

            {/* Filter Menu */}
            {renderFilterMenu()}

            {/* Incidents Table */}
            <Paper
                elevation={0}
                sx={{
                    width: '100%',
                    overflow: 'auto',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider'
                }}
            >
                <Table stickyHeader sx={{ minWidth: 1300 }}>
                    {renderTableHeader()}
                    <TableBody>
                        {incidents.length === 0 ? (
                            <EmptyState onNavigate={handleNavigateToNew} />
                        ) : (
                            incidents.map(renderIncidentRow)
                        )}
                    </TableBody>
                </Table>

                <TablePagination
                    component="div"
                    count={totalCount}
                    page={page}
                    rowsPerPage={rowsPerPage}
                    onPageChange={(e, newPage) => setPage(newPage)}
                    onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                    }}
                    rowsPerPageOptions={ROWS_PER_PAGE_OPTIONS}
                    sx={{ borderTop: '1px solid', borderColor: 'divider' }}
                />
            </Paper>

            {/* Individual Action Menu */}
            <Menu
                anchorEl={individualActionMenuAnchor}
                open={Boolean(individualActionMenuAnchor)}
                onClose={handleIndividualActionMenuClose}
                PaperProps={{
                    sx: { minWidth: 220, borderRadius: 2, mt: 1 }
                }}
            >
                <Typography variant="subtitle2" sx={{ px: 2, py: 1, color: 'text.secondary' }}>
                    Change Status
                </Typography>
                <Divider />

                {loadingIndividualActions ? (
                    <MenuItem disabled>
                        <CircularProgress size={20} sx={{ mr: 1 }} />
                        Loading...
                    </MenuItem>
                ) : individualActions.length === 0 ? (
                    <MenuItem disabled>
                        <Typography color="textSecondary">No status changes available</Typography>
                    </MenuItem>
                ) : (
                    individualActions.map((action, index) => {
                        const icons = [
                            <PlayArrowIcon fontSize="small" />,
                            <CheckCircleIcon fontSize="small" />,
                            <AssignmentIcon fontSize="small" />,
                            <SendIcon fontSize="small" />,
                            <WorkflowIcon fontSize="small" />
                        ];

                        const colors = [
                            COLORS.primary.main,
                            COLORS.success.main,
                            COLORS.warning.main,
                            COLORS.info.main,
                            COLORS.secondary.main,
                        ];

                        const iconIndex = index % icons.length;
                        const colorIndex = index % colors.length;

                        return (
                            <MenuItem
                                key={index}
                                onClick={() => handleIndividualActionSelect(action)}
                                sx={{ py: 1.5 }}
                            >
                                <Box sx={{ mr: 1.5, color: colors[colorIndex], display: 'flex', alignItems: 'center' }}>
                                    {icons[iconIndex]}
                                </Box>
                                <Box>
                                    <Typography variant="body2" fontWeight="500">
                                        {action.action}
                                    </Typography>
                                    <Typography variant="caption" color="textSecondary">
                                        Change to {action.next_state}
                                    </Typography>
                                </Box>
                            </MenuItem>
                        );
                    })
                )}
            </Menu>

            {/* Bulk Action Menu */}
            <Menu
                anchorEl={bulkActionMenuAnchor}
                open={Boolean(bulkActionMenuAnchor)}
                onClose={handleBulkActionMenuClose}
                PaperProps={{
                    sx: { minWidth: 280, borderRadius: 2, mt: 1 }
                }}
            >
                {bulkPermissionMessage ? (
                    <Box sx={{ p: 2 }}>
                        <Alert severity="warning" sx={{ mb: 1 }}>
                            {bulkPermissionMessage}
                        </Alert>
                        <Button 
                            fullWidth 
                            variant="outlined" 
                            onClick={handleBulkActionMenuClose}
                            size="small"
                        >
                            Close
                        </Button>
                    </Box>
                ) : (
                    <>
                        <Typography variant="subtitle2" sx={{ px: 2, py: 1, color: 'text.secondary' }}>
                            Bulk Status Change ({selectedRows.length})
                        </Typography>
                        <Divider />

                        {loadingBulkActions ? (
                            <MenuItem disabled>
                                <CircularProgress size={20} sx={{ mr: 1 }} />
                                Loading...
                            </MenuItem>
                        ) : bulkActions.length === 0 ? (
                            <MenuItem disabled>
                                <Typography color="textSecondary">No status changes available</Typography>
                            </MenuItem>
                        ) : (
                            bulkActions.map((action, index) => {
                                const icons = [
                                    <WorkflowIcon fontSize="small" />,
                                    <CheckCircleIcon fontSize="small" />,
                                    <AssignmentIcon fontSize="small" />,
                                    <SendIcon fontSize="small" />,
                                    <PlayArrowIcon fontSize="small" />
                                ];

                                const colors = [
                                    COLORS.primary.main,
                                    COLORS.success.main,
                                    COLORS.warning.main,
                                    COLORS.info.main,
                                    COLORS.secondary.main,
                                ];

                                const iconIndex = index % icons.length;
                                const colorIndex = index % colors.length;

                                return (
                                    <MenuItem
                                        key={index}
                                        onClick={() => handleBulkActionSelect(action)}
                                        sx={{ py: 1.5 }}
                                    >
                                        <Box sx={{ mr: 1.5, color: colors[colorIndex], display: 'flex', alignItems: 'center' }}>
                                            {icons[iconIndex]}
                                        </Box>
                                        <Box>
                                            <Typography variant="body2" fontWeight="500">
                                                {action.action}
                                            </Typography>
                                            <Typography variant="caption" color="textSecondary">
                                                Change to {action.next_state}
                                            </Typography>
                                        </Box>
                                    </MenuItem>
                                );
                            })
                        )}
                    </>
                )}
            </Menu>

            {/* Action Confirmation Dialog */}
            <Dialog open={actionDialogOpen} onClose={() => setActionDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: COLORS.primary.main, color: 'white', py: 2 }}>
                    {selectedAction?.action}
                </DialogTitle>
                <DialogContent sx={{ mt: 2 }}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                        {selectedIncidentForAction 
                            ? `This will change "${selectedIncidentForAction._id.slice(-6).toUpperCase()}" status to ` 
                            : `This will change ${selectedRows.length} incident(s) status to `}
                        <strong>{selectedAction?.next_state}</strong>
                    </Typography>
                   
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setActionDialogOpen(false)} variant="outlined">
                        Cancel
                    </Button>
                    <Button
                        onClick={selectedIncidentForAction ? handleIndividualActionConfirm : handleBulkActionConfirm}
                        variant="contained"
                        disabled={loadingIndividualActions || processingBulk}
                        sx={{ backgroundColor: COLORS.primary.main, '&:hover': { backgroundColor: '#1E4BB3' } }}
                    >
                        {loadingIndividualActions || processingBulk ? 'Processing...' : 'Confirm'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Bulk Action Dialog (kept for backward compatibility) */}
            <Dialog open={bulkActionDialog} onClose={() => setBulkActionDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: COLORS.primary.main, color: 'white', py: 2 }}>
                    {selectedBulkAction?.action} - {selectedRows.length} Selected
                </DialogTitle>
              
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setBulkActionDialog(false)} variant="outlined">
                        Cancel
                    </Button>
                    <Button
                        onClick={handleBulkActionConfirm}
                        variant="contained"
                        disabled={processingBulk}
                        sx={{ backgroundColor: COLORS.primary.main, '&:hover': { backgroundColor: '#1E4BB3' } }}
                    >
                        {processingBulk ? 'Processing...' : 'Confirm Bulk Action'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Alert Snackbar */}
            <Snackbar
                open={alert.open}
                autoHideDuration={4000}
                onClose={handleCloseAlert}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    severity={alert.severity}
                    variant="filled"
                    onClose={handleCloseAlert}
                    sx={{ borderRadius: 2 }}
                >
                    {alert.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

// ============================================
// INCIDENT DETAILS ROW COMPONENT
// ============================================
const IncidentDetailsRow = ({ incident, expanded, getLookupName, getDamageTypes, getActionsTaken, formatCurrency, formatDateTime }) => (
    <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={11}>
            <Collapse in={expanded} timeout="auto" unmountOnExit>
                <Box sx={{ p: 3, bgcolor: '#F9FAFB' }}>
                    <Grid container spacing={3}>
                        {/* Organization Info */}
                        <Grid item xs={12} md={4}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Organization Information
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Organization:</strong> {incident.organization?.name || 'N/A'}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Sector:</strong> {incident.sector?.name || 'N/A'}
                                </Typography>
                            </Paper>
                        </Grid>

                        {/* Full Address */}
                        <Grid item xs={12} md={4}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Full Address
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Region:</strong> {incident.region?.name || 'N/A'}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Sub City:</strong> {incident.subCity?.name || 'N/A'}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>District:</strong> {incident.district?.name || 'N/A'}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Town:</strong> {incident.town?.name || 'N/A'}
                                </Typography>
                                {incident.specificArea && (
                                    <Typography variant="body2">
                                        <strong>Specific Area:</strong> {incident.specificArea}
                                    </Typography>
                                )}
                            </Paper>
                        </Grid>

                        {/* Dates */}
                        <Grid item xs={12} md={4}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Timeline
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Reported:</strong> {formatDateTime(incident.reportDate)} {incident.reportTime}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Created:</strong> {formatDateTime(incident.createdAt)}
                                </Typography>
                                <Typography variant="body2">
                                    <strong>Updated:</strong> {formatDateTime(incident.updatedAt)}
                                </Typography>
                            </Paper>
                        </Grid>

                        {/* Damage Inflicted */}
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Damage Inflicted
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" paragraph>
                                    {getDamageTypes(incident.damageInflicted)}
                                </Typography>

                                {incident.damageInflicted?.includes('person') && incident.personDamage && (
                                    <Box sx={{ mt: 2, p: 2, bgcolor: '#F9FAFB', borderRadius: 1 }}>
                                        <Typography variant="body2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                            Person Damage Details
                                        </Typography>
                                        <Grid container spacing={2}>
                                            {incident.personDamage.type && (
                                                <Grid item xs={12} sm={4}>
                                                    <Typography variant="body2">
                                                        <strong>Type:</strong> {incident.personDamage.type}
                                                    </Typography>
                                                </Grid>
                                            )}
                                            {incident.personDamage.deathCount > 0 && (
                                                <Grid item xs={12} sm={4}>
                                                    <Typography variant="body2">
                                                        <strong>Deaths:</strong> {incident.personDamage.deathCount}
                                                    </Typography>
                                                </Grid>
                                            )}
                                            {incident.personDamage.injuredCount > 0 && (
                                                <Grid item xs={12} sm={4}>
                                                    <Typography variant="body2">
                                                        <strong>Injured:</strong> {incident.personDamage.injuredCount}
                                                    </Typography>
                                                </Grid>
                                            )}
                                        </Grid>
                                    </Box>
                                )}

                                {incident.damageInflicted?.includes('property') && incident.propertyDamage && (
                                    <Box sx={{ mt: 2, p: 2, bgcolor: '#F9FAFB', borderRadius: 1 }}>
                                        <Typography variant="body2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                            Property Damage
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Estimated:</strong> {formatCurrency(incident.propertyDamage.estimatedAmount)}
                                        </Typography>
                                        {incident.propertyDamage.cost && (
                                            <Typography variant="body2">
                                                <strong>Cost:</strong> {formatCurrency(incident.propertyDamage.cost)}
                                            </Typography>
                                        )}
                                    </Box>
                                )}

                                {incident.damageInflicted?.includes('financial') && incident.financialLoss && (
                                    <Box sx={{ mt: 2, p: 2, bgcolor: '#F9FAFB', borderRadius: 1 }}>
                                        <Typography variant="body2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                            Financial Loss
                                        </Typography>
                                        <Typography variant="body2">
                                            <strong>Amount:</strong> {formatCurrency(incident.financialLoss.amount)}
                                        </Typography>
                                    </Box>
                                )}

                                {incident.damageInflicted?.includes('brand') && incident.brandDamage && (
                                    <Box sx={{ mt: 2, p: 2, bgcolor: '#F9FAFB', borderRadius: 1 }}>
                                        <Typography variant="body2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                            Brand Damage
                                        </Typography>
                                        <Typography variant="body2" paragraph>
                                            {incident.brandDamage.description}
                                        </Typography>
                                        {incident.brandDamage.estimatedCost && (
                                            <Typography variant="body2">
                                                <strong>Estimated Cost:</strong> {formatCurrency(incident.brandDamage.estimatedCost)}
                                            </Typography>
                                        )}
                                    </Box>
                                )}
                            </Paper>
                        </Grid>

                        {/* Description */}
                        <Grid item xs={12}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Incident Description
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" paragraph>
                                    {incident.description || 'No description provided'}
                                </Typography>
                                {incident.modusOperandi && (
                                    <>
                                        <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600, mt: 2 }}>
                                            Additional Details
                                        </Typography>
                                        <Typography variant="body2">
                                            {incident.modusOperandi}
                                        </Typography>
                                    </>
                                )}
                            </Paper>
                        </Grid>

                        {/* Actions Taken */}
                        <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Actions Taken
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" paragraph>
                                    {getActionsTaken(incident.actionsTaken)}
                                </Typography>
                                {incident.executedBy && (
                                    <Typography variant="body2">
                                        <strong>Executed By:</strong> {incident.executedBy === 'internal' ? 'Internal Staff' : 'External Person'}
                                    </Typography>
                                )}
                            </Paper>
                        </Grid>

                        {/* Suspect Information */}
                        <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Suspect Information
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Arrested:</strong> {incident.suspects?.arrestedCount?.toString() ?? 0}
                                </Typography>
                                <Typography variant="body2" gutterBottom>
                                    <strong>Escaped:</strong> {incident.suspects?.escapedCount?.toString() ?? 0}
                                </Typography>
                                {incident.suspects?.noneSuspect && (
                                    <Typography variant="body2" color="textSecondary">
                                        No suspects identified
                                    </Typography>
                                )}
                            </Paper>
                        </Grid>

                        {/* Main Cause & Expected Support */}
                        <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Main Cause
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2">
                                    {incident.mainCause || 'Not specified'}
                                </Typography>
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <Typography variant="subtitle2" color="primary" gutterBottom sx={{ fontWeight: 600 }}>
                                Expected Support
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: 'white', borderRadius: 2 }}>
                                <Typography variant="body2">
                                    {incident.expectedSupport || 'Not specified'}
                                </Typography>
                            </Paper>
                        </Grid>
                    </Grid>
                </Box>
            </Collapse>
        </TableCell>
    </TableRow>
);

export default IncidentList;