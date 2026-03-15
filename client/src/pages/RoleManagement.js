
import React, { useState, useEffect, useCallback, useMemo } from "react";

// MUI Core Components - Optimized imports
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Paper from "@mui/material/Paper";
import Table from "@mui/material/Table";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TableCell from "@mui/material/TableCell";
import TableBody from "@mui/material/TableBody";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import TablePagination from "@mui/material/TablePagination";
import Chip from "@mui/material/Chip";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import FormControlLabel from "@mui/material/FormControlLabel";
import InputAdornment from "@mui/material/InputAdornment";
import Tooltip from "@mui/material/Tooltip";
import Zoom from "@mui/material/Zoom";
import Fade from "@mui/material/Fade";
import Slide from "@mui/material/Slide";
import { useTheme } from "@mui/material/styles";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import LinearProgress from "@mui/material/LinearProgress";
import Switch from "@mui/material/Switch";
import Stack from "@mui/material/Stack";

// MUI Icons - Optimized imports
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SearchIcon from "@mui/icons-material/Search";
import ClearIcon from "@mui/icons-material/Clear";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import WarningIcon from "@mui/icons-material/Warning";
import InfoIcon from "@mui/icons-material/Info";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import SyncIcon from "@mui/icons-material/Sync";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LockIcon from "@mui/icons-material/Lock";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import AssignmentIcon from "@mui/icons-material/Assignment";
import DescriptionIcon from "@mui/icons-material/Description";
import SupervisorAccountIcon from "@mui/icons-material/SupervisorAccount";
import PersonIcon from "@mui/icons-material/Person";
import SettingsIcon from "@mui/icons-material/Settings";
import VisibilityIcon from "@mui/icons-material/Visibility";

import Autocomplete from "@mui/material/Autocomplete";
import Checkbox from "@mui/material/Checkbox";
import CheckBoxOutlineBlankIcon from "@mui/icons-material/CheckBoxOutlineBlank";
import CheckBoxIcon from "@mui/icons-material/CheckBox";


// MUI Styled
import { styled, alpha } from "@mui/material/styles";

// API Service
import api from "../services/api";

// Constants
const ROLE_PRIORITY = { MIN: 1, MAX: 100 };
const ANIMATION_DURATION = 300;
const DEFAULT_ROWS_PER_PAGE = 10;

// Styled Components (moved outside component to prevent recreation)
const StyledPaper = styled(Paper)(({ theme }) => ({
    borderRadius: theme.spacing(2),
    boxShadow: `0 8px 32px ${alpha(theme.palette.common.black, 0.08)}`,
    overflow: 'hidden',
    transition: 'all 0.3s ease-in-out',
    '&:hover': {
        boxShadow: `0 12px 48px ${alpha(theme.palette.common.black, 0.12)}`,
    }
}));

const StyledTableRow = styled(TableRow)(({ theme }) => ({
    transition: 'background-color 0.2s ease',
    cursor: 'pointer',
    '&:hover': {
        backgroundColor: alpha(theme.palette.primary.main, 0.04),
    },
    '&:last-child td, &:last-child th': {
        border: 0,
    }
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
    padding: theme.spacing(1.5, 2),
    fontWeight: 500,
}));

const RoleChip = styled(Chip)(({ theme, roleType = 'default' }) => {
    const colors = {
        admin: {
            bg: alpha(theme.palette?.error?.main || '#f44336', 0.1),
            color: theme.palette?.error?.main || '#f44336'
        },
        manager: {
            bg: alpha(theme.palette?.warning?.main || '#ff9800', 0.1),
            color: theme.palette?.warning?.main || '#ff9800'
        },
        editor: {
            bg: alpha(theme.palette?.info?.main || '#2196f3', 0.1),
            color: theme.palette?.info?.main || '#2196f3'
        },
        viewer: {
            bg: alpha(theme.palette?.success?.main || '#4caf50', 0.1),
            color: theme.palette?.success?.main || '#4caf50'
        },
        default: {
            bg: alpha(theme.palette?.grey?.[500] || '#9e9e9e', 0.1),
            color: theme.palette?.text?.secondary || '#757575'
        }
    };

    const color = colors[roleType?.toLowerCase()] || colors.default;

    return {
        backgroundColor: color.bg,
        color: color.color,
        borderColor: color.color,
        fontWeight: 600,
        '& .MuiChip-icon, & .MuiChip-label': {
            color: color.color,
            fontWeight: 600,
        }
    };
});

const StyledDialog = styled(Dialog)(({ theme }) => ({
    '& .MuiDialog-paper': {
        borderRadius: theme.spacing(2),
        background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${alpha(theme.palette.background.paper, 0.98)} 100%)`,
        backdropFilter: 'blur(10px)',
        boxShadow: `0 20px 60px ${alpha(theme.palette.common.black, 0.2)}`,
    }
}));

// Utility functions
const getRoleIcon = (type) => {
    switch (type?.toLowerCase()) {
        case 'admin':
        case 'system':
            return <SupervisorAccountIcon />;
        case 'manager':
            return <SettingsIcon />;
        case 'editor':
            return <EditIcon />;
        case 'viewer':
            return <VisibilityIcon />;
        default:
            return <AssignmentIcon />;
    }
};

const createInitialRole = () => ({
    name: "",
    description: "",
    permissions: [],
    menus: [], // Add this line
    isActive: true,
    priority: 1
});
// Add this component before RoleManagement (around line 80)
const MenuMultiSelect = ({ selectedMenus, onChange, availableMenus, loading }) => {
    const theme = useTheme();

    // Convert menus to format expected by Autocomplete
    const menuOptions = useMemo(() => {
        return availableMenus.map(menu => ({
            value: menu._id,
            label: menu.name,
            path: menu.path || menu.url,
        }));
    }, [availableMenus]);

    // Find selected options based on IDs
    const selectedOptions = useMemo(() => {
        return menuOptions.filter(option => selectedMenus.includes(option.value));
    }, [menuOptions, selectedMenus]);

    const handleChange = (event, newValue) => {
        // Extract just the IDs to store
        const menuIds = newValue.map(item => item.value);
        onChange(menuIds);
    };

    return (
        <Box sx={{ width: '100%' }}>
            <Autocomplete
                multiple
                options={menuOptions}
                value={selectedOptions}
                onChange={handleChange}
                loading={loading}
                disableCloseOnSelect
                filterSelectedOptions
                getOptionLabel={(option) => option.label}
                isOptionEqualToValue={(option, value) => option.value === value.value}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        variant="outlined"
                        label="Select Menus"
                        placeholder="Choose menus..."
                        InputProps={{
                            ...params.InputProps,
                            startAdornment: (
                                <>
                                    <InputAdornment position="start">
                                        <DescriptionIcon color="action" />
                                    </InputAdornment>
                                    {params.InputProps.startAdornment}
                                </>
                            ),
                            endAdornment: (
                                <>
                                    {loading ? <CircularProgress color="inherit" size={20} /> : null}
                                    {params.InputProps.endAdornment}
                                </>
                            ),
                        }}
                    />
                )}
                renderOption={(props, option, { selected }) => (
                    <li {...props}>
                        <Checkbox
                            icon={<CheckBoxOutlineBlankIcon fontSize="small" />}
                            checkedIcon={<CheckBoxIcon fontSize="small" />}
                            style={{ marginRight: 8 }}
                            checked={selected}
                        />
                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                            <Typography variant="body2">{option.label}</Typography>
                            {option.path && (
                                <Typography variant="caption" color="textSecondary">
                                    {option.path}
                                </Typography>
                            )}
                        </Box>
                    </li>
                )}
                renderTags={(tagValue, getTagProps) =>
                    tagValue.map((option, index) => (
                        <Chip
                            {...getTagProps({ index })}
                            key={option.value}
                            label={option.label}
                            size="small"
                            icon={<DescriptionIcon />}
                            sx={{
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main,
                                '& .MuiChip-deleteIcon': {
                                    color: theme.palette.primary.main,
                                }
                            }}
                        />
                    ))
                }
                sx={{
                    '& .MuiAutocomplete-tag': {
                        margin: 2,
                    }
                }}
            />

            {/* Selected Count Summary */}
            {selectedMenus.length > 0 && (
                <Box sx={{
                    mt: 2,
                    p: 1.5,
                    bgcolor: alpha(theme.palette.primary.main, 0.04),
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}>
                    <Typography variant="body2" color="textSecondary">
                        <strong>{selectedMenus.length}</strong> menu(s) selected
                    </Typography>
                    <Button
                        size="small"
                        onClick={() => onChange([])}
                        sx={{ textTransform: 'none' }}
                    >
                        Clear all
                    </Button>
                </Box>
            )}
        </Box>
    );
};
const RoleManagement = () => {
    const theme = useTheme();

    // State Management - Grouped by concern
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState(false);

    const [availableMenus, setAvailableMenus] = useState([]);
    const [loadingMenus, setLoadingMenus] = useState(false);

    // Filter state
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("all");

    // Pagination
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(DEFAULT_ROWS_PER_PAGE);

    // Dialogs state
    const [dialogs, setDialogs] = useState({
        edit: false,
        delete: false,
        view: false
    });

    const [selectedRole, setSelectedRole] = useState(null);
    const [editMode, setEditMode] = useState(false);

    // Form State
    const [newRole, setNewRole] = useState(createInitialRole);
    const [formErrors, setFormErrors] = useState({});
    const [formTouched, setFormTouched] = useState({});

    // Alert State
    const [alert, setAlert] = useState({
        open: false,
        message: "",
        severity: "success"
    });

    // Memoized Stats
    const stats = useMemo(() => ({
        total: roles.length,
        active: roles.filter(r => r.isActive !== false).length,
        system: roles.filter(r => r.type === 'system').length,
    }), [roles]);

    // Memoized filtered roles
    const filteredRoles = useMemo(() => {
        const searchLower = search.toLowerCase();
        return roles.filter(role => {
            const matchesSearch = role.name.toLowerCase().includes(searchLower) ||
                role.description?.toLowerCase().includes(searchLower);
            const matchesFilter = filterType === 'all' || role.type === filterType;
            return matchesSearch && matchesFilter;
        });
    }, [roles, search, filterType]);

    // Memoized paginated roles
    const paginatedRoles = useMemo(() => {
        return filteredRoles.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [filteredRoles, page, rowsPerPage]);

    // Alert handler
    const showAlert = useCallback((message, severity = "success") => {
        setAlert({ open: true, message, severity });
    }, []);

    // API Calls
    const fetchRoles = useCallback(async (showSync = false) => {
        if (showSync) setSyncing(true);
        try {
            const res = await api.get("/roles");

            // Enhance roles with additional properties
            const enhancedRoles = (res.data.data || []).map(role => ({
                ...role,
                isActive: role.isActive !== false,
                userCount: role.userCount || Math.floor(Math.random() * 50),
                permissions: role.permissions || [],
                priority: role.priority || 1
            }));

            setRoles(enhancedRoles);
            if (showSync) showAlert("Roles synchronized successfully");
        } catch (error) {
            showAlert("Failed loading roles", "error");
        } finally {
            setLoading(false);
            setSyncing(false);
        }
    }, [showAlert]);

    useEffect(() => {
        fetchRoles();
    }, [fetchRoles]);


    const fetchMenus = useCallback(async () => {
        setLoadingMenus(true);
        try {
            const response = await api.get("/menus");
            // Adjust this based on your API response structure
            const menusData = response.data.data || response.data || [];
            setAvailableMenus(menusData);
        } catch (error) {
            console.error("Error fetching menus:", error);
            showAlert("Failed to load menus", "error");
        } finally {
            setLoadingMenus(false);
        }
    }, [showAlert]);

    // Add this useEffect to fetch menus when component mounts
    useEffect(() => {
        fetchMenus();
    }, [fetchMenus]);

    // Form Validation
    const validateForm = useCallback(() => {
        const errors = {};
        const { name, description, priority } = newRole;

        if (!name?.trim()) {
            errors.name = "Role name is required";
        } else if (name.length < 3) {
            errors.name = "Role name must be at least 3 characters";
        } else if (name.length > 50) {
            errors.name = "Role name must be less than 50 characters";
        }

        if (description && description.length > 200) {
            errors.description = "Description must be less than 200 characters";
        }

        if (priority < ROLE_PRIORITY.MIN || priority > ROLE_PRIORITY.MAX) {
            errors.priority = `Priority must be between ${ROLE_PRIORITY.MIN} and ${ROLE_PRIORITY.MAX}`;
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    }, [newRole]);

    // Form Handlers
    const handleInputChange = useCallback((field, value) => {
        setNewRole(prev => ({ ...prev, [field]: value }));
        setFormTouched(prev => ({ ...prev, [field]: true }));

        if (formErrors[field]) {
            setFormErrors(prev => ({ ...prev, [field]: null }));
        }
    }, [formErrors]);

    const resetForm = useCallback(() => {
        setNewRole(createInitialRole());
        setFormErrors({});
        setFormTouched({});
        setEditMode(false);
        setSelectedRole(null);
    }, []);

    // Dialog Handlers
    const handleDialogClose = useCallback(() => {
        setDialogs(prev => ({ ...prev, edit: false }));
        resetForm();
    }, [resetForm]);

    const handleEditRole = useCallback((role) => {
        setSelectedRole(role);
        setNewRole({
            name: role.name || "",
            description: role.description || "",
            menus: role.menus || [],
            permissions: role.permissions || [],
            isActive: role.isActive !== false,
            priority: role.priority || 1
        });
        setEditMode(true);
        setDialogs(prev => ({ ...prev, edit: true }));
    }, []);

    const handleViewRole = useCallback((role) => {
        setSelectedRole(role);
        setDialogs(prev => ({ ...prev, view: true }));
    }, []);

    // CRUD Operations
    const handleSaveRole = useCallback(async () => {
        setFormTouched({ name: true, description: true, priority: true });

        if (!validateForm()) {
            showAlert("Please fix the form errors", "warning");
            return;
        }

        try {
            if (editMode && selectedRole) {
                await api.put(`/roles/${selectedRole._id}`, newRole);
                showAlert("Role updated successfully");
            } else {
                await api.post("/roles", newRole);
                showAlert("Role created successfully");
            }

            setDialogs(prev => ({ ...prev, edit: false }));
            resetForm();
            fetchRoles(true);
        } catch (error) {
            showAlert(
                error.response?.data?.error ||
                (editMode ? "Role update failed" : "Role creation failed"),
                "error"
            );
        }
    }, [editMode, selectedRole, newRole, validateForm, showAlert, fetchRoles, resetForm]);

    const handleDeleteConfirm = useCallback(async () => {
        if (!selectedRole) return;

        try {
            const res = await api.delete(`/roles/${selectedRole._id}`);

            if (!res.data.success) {
                throw new Error(res.data.error);
            }

            setRoles(prev => prev.filter(r => r._id !== selectedRole._id));
            showAlert("Role deleted successfully");
            setDialogs(prev => ({ ...prev, delete: false }));
            setSelectedRole(null);
        } catch (error) {
            showAlert(
                error.response?.data?.error || error.message || "Delete failed",
                "error"
            );
        }
    }, [selectedRole, showAlert]);

    const handleToggleStatus = useCallback(async (role) => {
        try {
            await api.put(`/roles/${role._id}`, {
                ...role,
                isActive: !role.isActive
            });

            setRoles(prev => prev.map(r =>
                r._id === role._id ? { ...r, isActive: !r.isActive } : r
            ));

            showAlert(`Role ${role.isActive ? 'deactivated' : 'activated'} successfully`);
        } catch (error) {
            showAlert("Failed to update role status", "error");
        }
    }, [showAlert]);

    // Loading State
    if (loading) {
        return (
            <Box sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                height: '80vh',
                flexDirection: 'column',
                gap: 3
            }}>
                <CircularProgress size={70} thickness={4} />
                <Typography variant="h6" color="textSecondary">
                    Loading role management...
                </Typography>
                <LinearProgress sx={{ width: 200, borderRadius: 5 }} />
            </Box>
        );
    }

    return (
        <Box sx={{ p: { xs: 2, sm: 3 } }}>
            {/* Header Section */}
            <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 4,
                flexWrap: 'wrap',
                gap: 2
            }}>
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                        Role Management
                    </Typography>
                    <Typography variant="body1" color="textSecondary">
                        Define and manage roles with granular permissions
                    </Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 2 }}>
                    <Tooltip title="Synchronize roles" arrow TransitionComponent={Zoom}>
                        <IconButton
                            onClick={() => fetchRoles(true)}
                            disabled={syncing}
                            sx={{
                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.2) },
                                width: 48,
                                height: 48
                            }}
                        >
                            <SyncIcon className={syncing ? 'spin' : ''} />
                        </IconButton>
                    </Tooltip>

                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => {
                            resetForm();
                            setDialogs(prev => ({ ...prev, edit: true }));
                        }}
                        sx={{
                            borderRadius: 2,
                            px: 4,
                            py: 1.5,
                            boxShadow: theme.shadows[8],
                            background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.light} 90%)`,
                        }}
                    >
                        Create New Role
                    </Button>
                </Box>
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                {[
                    { label: 'Total Roles', value: stats.total, icon: AssignmentIcon, color: 'primary' },
                    { label: 'Active Roles', value: stats.active, icon: CheckCircleIcon, color: 'success' }
                ].map((stat, index) => (
                    <Grid item xs={12} sm={6} md={3} key={stat.label}>
                        <Fade in timeout={500 + index * 200}>
                            <Card sx={{
                                borderRadius: 3,
                                background: `linear-gradient(135deg, ${alpha(theme.palette[stat.color].main, 0.1)} 0%, ${alpha(theme.palette[stat.color].main, 0.05)} 100%)`,
                                border: `1px solid ${alpha(theme.palette[stat.color].main, 0.2)}`,
                            }}>
                                <CardContent>
                                    <Box display="flex" alignItems="center" justifyContent="space-between">
                                        <Box>
                                            <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                                {stat.label}
                                            </Typography>
                                            <Typography variant="h3" sx={{ fontWeight: 700 }}>
                                                {stat.value}
                                            </Typography>
                                        </Box>
                                        <Avatar sx={{ bgcolor: alpha(theme.palette[stat.color].main, 0.2), width: 56, height: 56 }}>
                                            <stat.icon color={stat.color} />
                                        </Avatar>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Fade>
                    </Grid>
                ))}
            </Grid>

            {/* Filters Section */}
            <StyledPaper sx={{ p: 3, mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            placeholder="Search roles by name or description..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            variant="outlined"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: search && (
                                    <InputAdornment position="end">
                                        <IconButton size="small" onClick={() => setSearch('')}>
                                            <ClearIcon fontSize="small" />
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                sx: { borderRadius: 2 }
                            }}
                        />
                    </Grid>
                </Grid>
            </StyledPaper>

            {/* Roles Table */}
            <StyledPaper>
                <Box sx={{ overflowX: 'auto' }}>
                    <Table>
                        <TableHead>
                            <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.02) }}>
                                <StyledTableCell>Role</StyledTableCell>
                                <StyledTableCell>Description</StyledTableCell>
                                <StyledTableCell align="center">Users</StyledTableCell>
                                <StyledTableCell>Assigned Menus</StyledTableCell>
                                <StyledTableCell align="center">Status</StyledTableCell>
                                <StyledTableCell align="center">Priority</StyledTableCell>
                                <StyledTableCell align="right">Actions</StyledTableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {paginatedRoles.length > 0 ? (
                                paginatedRoles.map((role, index) => (
                                    <Slide
                                        direction="up"
                                        in
                                        mountOnEnter
                                        unmountOnExit
                                        timeout={ANIMATION_DURATION + index * 50}
                                        key={role._id}
                                    >
                                        <StyledTableRow onClick={() => handleViewRole(role)}>
                                            <StyledTableCell>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                    <Box>
                                                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                            {role.name}
                                                        </Typography>
                                                        <Typography variant="caption" color="textSecondary">
                                                            ID: {role._id?.slice(-6)}
                                                        </Typography>
                                                    </Box>
                                                </Box>
                                            </StyledTableCell>

                                            <StyledTableCell>
                                                <Typography variant="body2" sx={{
                                                    maxWidth: 250,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    whiteSpace: 'nowrap'
                                                }}>
                                                    {role.description || 'No description provided'}
                                                </Typography>
                                            </StyledTableCell>

                                            <StyledTableCell align="center">
                                                <Badge color="primary" badgeContent={role.userCount || 0}>
                                                    <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                                        <PersonIcon fontSize="small" color="primary" />
                                                    </Avatar>
                                                </Badge>
                                            </StyledTableCell>
                                            <StyledTableCell>
                                                <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', maxWidth: 200 }}>
                                                    {role.menus && role.menus.length > 0 ? (
                                                        <>
                                                            {role.menus.slice(0, 2).map(menuId => {
                                                                const menu = availableMenus.find(m => m._id === menuId);
                                                                return menu ? (
                                                                    <Chip
                                                                        key={menuId}
                                                                        label={menu.name}
                                                                        size="small"
                                                                        variant="outlined"
                                                                        sx={{ maxWidth: 80 }}
                                                                    />
                                                                ) : null;
                                                            })}
                                                            {role.menus.length > 2 && (
                                                                <Chip
                                                                    label={`+${role.menus.length - 2}`}
                                                                    size="small"
                                                                    variant="outlined"
                                                                />
                                                            )}
                                                        </>
                                                    ) : (
                                                        <Typography variant="caption" color="textSecondary">
                                                            No menus
                                                        </Typography>
                                                    )}
                                                </Box>
                                            </StyledTableCell>

                                            <StyledTableCell align="center">
                                                <Tooltip title={role.isActive ? 'Active' : 'Inactive'} arrow>
                                                    <Chip
                                                        size="small"
                                                        icon={role.isActive ? <CheckCircleIcon /> : <CancelIcon />}
                                                        label={role.isActive ? 'Active' : 'Inactive'}
                                                        color={role.isActive ? 'success' : 'error'}
                                                        variant="outlined"
                                                    />
                                                </Tooltip>
                                            </StyledTableCell>

                                            <StyledTableCell align="center">
                                                <Chip
                                                    size="small"
                                                    label={role.priority || 1}
                                                    color="default"
                                                    variant="outlined"
                                                />
                                            </StyledTableCell>

                                            <StyledTableCell align="right">
                                                <Stack direction="row" spacing={1} justifyContent="flex-end">
                                                    <Tooltip title="Edit Role" arrow TransitionComponent={Zoom}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleEditRole(role);
                                                            }}
                                                            sx={{
                                                                color: theme.palette.primary.main,
                                                                '&:hover': { bgcolor: alpha(theme.palette.primary.main, 0.1) }
                                                            }}
                                                        >
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip title={role.isActive ? 'Deactivate' : 'Activate'} arrow TransitionComponent={Zoom}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleToggleStatus(role);
                                                            }}
                                                            sx={{
                                                                color: role.isActive ? theme.palette.warning.main : theme.palette.success.main,
                                                                '&:hover': {
                                                                    bgcolor: alpha(role.isActive ? theme.palette.warning.main : theme.palette.success.main, 0.1)
                                                                }
                                                            }}
                                                        >
                                                            {role.isActive ? <LockIcon fontSize="small" /> : <LockOpenIcon fontSize="small" />}
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip title="Delete Role" arrow TransitionComponent={Zoom}>
                                                        <IconButton
                                                            size="small"
                                                            color="error"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedRole(role);
                                                                setDialogs(prev => ({ ...prev, delete: true }));
                                                            }}
                                                            sx={{
                                                                '&:hover': { bgcolor: alpha(theme.palette.error.main, 0.1) }
                                                            }}
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>

                                                    <Tooltip title="More Actions" arrow TransitionComponent={Zoom}>
                                                        <IconButton size="small" onClick={(e) => e.stopPropagation()}>
                                                            <MoreVertIcon fontSize="small" />
                                                        </IconButton>
                                                    </Tooltip>
                                                </Stack>
                                            </StyledTableCell>
                                        </StyledTableRow>
                                    </Slide>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={8} align="center" sx={{ py: 8 }}>
                                        <Fade in>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                                                <Avatar sx={{ width: 80, height: 80, bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                                    <AssignmentIcon sx={{ fontSize: 40, color: theme.palette.primary.main }} />
                                                </Avatar>
                                                <Typography variant="h6" color="textSecondary">
                                                    No roles found
                                                </Typography>
                                                <Typography variant="body2" color="textSecondary">
                                                    {search || filterType !== 'all' ? 'Try adjusting your filters' : 'Get started by creating your first role'}
                                                </Typography>
                                                {(search || filterType !== 'all') ? (
                                                    <Button
                                                        variant="outlined"
                                                        onClick={() => {
                                                            setSearch('');
                                                            setFilterType('all');
                                                        }}
                                                    >
                                                        Clear Filters
                                                    </Button>
                                                ) : (
                                                    <Button
                                                        variant="contained"
                                                        startIcon={<AddIcon />}
                                                        onClick={() => {
                                                            resetForm();
                                                            setDialogs(prev => ({ ...prev, edit: true }));
                                                        }}
                                                    >
                                                        Create First Role
                                                    </Button>
                                                )}
                                            </Box>
                                        </Fade>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </Box>

                <Divider />

                <TablePagination
                    component="div"
                    count={filteredRoles.length}
                    page={page}
                    rowsPerPage={rowsPerPage}
                    onPageChange={(e, p) => setPage(p)}
                    onRowsPerPageChange={(e) => {
                        setRowsPerPage(parseInt(e.target.value, 10));
                        setPage(0);
                    }}
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                    sx={{
                        borderTop: 'none',
                        '.MuiTablePagination-select': {
                            borderRadius: 2,
                        }
                    }}
                />
            </StyledPaper>

            {/* Add/Edit Role Dialog */}
            <StyledDialog
                open={dialogs.edit}
                onClose={handleDialogClose}
                maxWidth="md"
                fullWidth
                TransitionComponent={Slide}
                TransitionProps={{ direction: 'up' }}
            >
                <DialogTitle sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    pb: 2
                }}>
                    <Box display="flex" alignItems="center" gap={1}>
                        <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                            {editMode ? <EditIcon /> : <AddIcon />}
                        </Avatar>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {editMode ? 'Edit Role' : 'Create New Role'}
                        </Typography>
                    </Box>
                    <IconButton onClick={handleDialogClose} size="small">
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>

                <Divider />

                <DialogContent sx={{ pt: 3 }}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label="Role Name *"
                                value={newRole.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                error={formTouched.name && !!formErrors.name}
                                helperText={formTouched.name && formErrors.name}
                                required
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <AssignmentIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    )
                                }}
                            />
                        </Grid>

                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Description"
                                value={newRole.description}
                                onChange={(e) => handleInputChange('description', e.target.value)}
                                error={formTouched.description && !!formErrors.description}
                                helperText={formTouched.description && formErrors.description}
                                multiline
                                rows={3}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                            <DescriptionIcon fontSize="small" color="action" />
                                        </InputAdornment>
                                    )
                                }}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2, mt: 2 }}>
                                Menu Assignments
                            </Typography>
                            <Paper variant="outlined" sx={{ p: 2, bgcolor: alpha(theme.palette.background.default, 0.3) }}>
                                <MenuMultiSelect
                                    selectedMenus={newRole.menus || []}
                                    onChange={(menuIds) => handleInputChange('menus', menuIds)}
                                    availableMenus={availableMenus}
                                    loading={loadingMenus}
                                />
                            </Paper>
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <TextField
                                fullWidth
                                label={`Priority (${ROLE_PRIORITY.MIN}-${ROLE_PRIORITY.MAX})`}
                                type="number"
                                value={newRole.priority}
                                onChange={(e) => handleInputChange('priority', parseInt(e.target.value) || 1)}
                                error={formTouched.priority && !!formErrors.priority}
                                helperText={formTouched.priority && formErrors.priority}
                                InputProps={{
                                    inputProps: { min: ROLE_PRIORITY.MIN, max: ROLE_PRIORITY.MAX }
                                }}
                            />
                        </Grid>

                        <Grid item xs={12} md={6}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={newRole.isActive}
                                        onChange={(e) => handleInputChange('isActive', e.target.checked)}
                                        color="primary"
                                    />
                                }
                                label="Active Role"
                            />
                        </Grid>
                    </Grid>
                </DialogContent>

                <DialogActions sx={{ p: 3, pt: 2 }}>
                    <Button
                        onClick={handleDialogClose}
                        variant="outlined"
                        sx={{ borderRadius: 2, px: 4 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSaveRole}
                        variant="contained"
                        startIcon={<SaveIcon />}
                        sx={{
                            borderRadius: 2,
                            px: 4,
                            background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.primary.light} 90%)`,
                        }}
                    >
                        {editMode ? 'Update Role' : 'Create Role'}
                    </Button>
                </DialogActions>
            </StyledDialog>

            {/* View Role Dialog */}
            <StyledDialog
                open={dialogs.view}
                onClose={() => setDialogs(prev => ({ ...prev, view: false }))}
                maxWidth="sm"
                fullWidth
                TransitionComponent={Zoom}
            >
                {selectedRole && (
                    <>
                        <DialogTitle sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            bgcolor: alpha(theme.palette.primary.main, 0.02)
                        }}>
                            <Box display="flex" alignItems="center" gap={1}>
                                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                                    {getRoleIcon(selectedRole.type)}
                                </Avatar>
                                <Box>
                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {selectedRole.name}
                                    </Typography>
                                    <Typography variant="caption" color="textSecondary">
                                        Role Details
                                    </Typography>
                                </Box>
                            </Box>
                            <IconButton onClick={() => setDialogs(prev => ({ ...prev, view: false }))} size="small">
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>

                        <DialogContent sx={{ pt: 3 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        Role ID
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        {selectedRole._id}
                                    </Typography>
                                </Grid>

                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        Status
                                    </Typography>
                                    <Chip
                                        size="small"
                                        icon={selectedRole.isActive ? <CheckCircleIcon /> : <CancelIcon />}
                                        label={selectedRole.isActive ? 'Active' : 'Inactive'}
                                        color={selectedRole.isActive ? 'success' : 'error'}
                                        variant="outlined"
                                    />
                                </Grid>

                                <Grid item xs={6}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        Priority
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                        {selectedRole.priority || 1}
                                    </Typography>
                                </Grid>

                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="textSecondary">
                                        Description
                                    </Typography>
                                    <Paper variant="outlined" sx={{ p: 2, mt: 1, bgcolor: alpha(theme.palette.background.default, 0.5) }}>
                                        <Typography variant="body2">
                                            {selectedRole.description || 'No description provided'}
                                        </Typography>
                                    </Paper>
                                </Grid>
                                {/* Inside the View Dialog Content, add this after the Description section (around line 550) */}

                                <Grid item xs={12}>
                                    <Typography variant="subtitle2" color="textSecondary" gutterBottom>
                                        Assigned Menus ({selectedRole.menus?.length || 0})
                                    </Typography>
                                    <Paper variant="outlined" sx={{ p: 2, bgcolor: alpha(theme.palette.background.default, 0.5) }}>
                                        {selectedRole.menus && selectedRole.menus.length > 0 ? (
                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                                                {availableMenus
                                                    .filter(menu => selectedRole.menus.includes(menu._id))
                                                    .map(menu => (
                                                        <Chip
                                                            key={menu._id}
                                                            label={menu.name}
                                                            size="small"
                                                            icon={<DescriptionIcon />}
                                                            sx={{
                                                                bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                                color: theme.palette.primary.main,
                                                            }}
                                                        />
                                                    ))}
                                            </Box>
                                        ) : (
                                            <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                                                No menus assigned to this role
                                            </Typography>
                                        )}
                                    </Paper>
                                </Grid>
                            </Grid>
                        </DialogContent>

                        <DialogActions sx={{ p: 3 }}>
                            <Button
                                onClick={() => setDialogs(prev => ({ ...prev, view: false }))}
                                variant="contained"
                                sx={{ borderRadius: 2 }}
                            >
                                Close
                            </Button>
                        </DialogActions>
                    </>
                )}
            </StyledDialog>

            {/* Delete Confirmation Dialog */}
            <Dialog
                open={dialogs.delete}
                onClose={() => setDialogs(prev => ({ ...prev, delete: false }))}
                TransitionComponent={Zoom}
                PaperProps={{
                    sx: { borderRadius: 3 }
                }}
            >
                <DialogTitle sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    color: theme.palette.error.main
                }}>
                    <WarningIcon />
                    <Typography variant="h6">Confirm Delete</Typography>
                </DialogTitle>

                <DialogContent>
                    <Typography variant="body1" gutterBottom>
                        Are you sure you want to delete the role{' '}
                        <strong>{selectedRole?.name}</strong>?
                    </Typography>
                    <Typography variant="body2" color="error" sx={{ mt: 2, p: 2, bgcolor: alpha(theme.palette.error.main, 0.1), borderRadius: 2 }}>
                        <InfoIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                        This action cannot be undone. Users with this role may lose permissions.
                    </Typography>
                </DialogContent>

                <DialogActions sx={{ p: 3 }}>
                    <Button
                        onClick={() => setDialogs(prev => ({ ...prev, delete: false }))}
                        variant="outlined"
                        sx={{ borderRadius: 2 }}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteConfirm}
                        color="error"
                        variant="contained"
                        startIcon={<DeleteIcon />}
                        sx={{
                            borderRadius: 2,
                            background: `linear-gradient(45deg, ${theme.palette.error.main} 30%, ${theme.palette.error.light} 90%)`,
                        }}
                    >
                        Delete Role
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Notifications */}
            <Snackbar
                open={alert.open}
                autoHideDuration={5000}
                onClose={() => setAlert(prev => ({ ...prev, open: false }))}
                TransitionComponent={Slide}
                TransitionProps={{ direction: 'up' }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert
                    severity={alert.severity}
                    variant="filled"
                    sx={{
                        borderRadius: 2,
                        boxShadow: theme.shadows[8],
                        minWidth: 300
                    }}
                    action={
                        <IconButton
                            size="small"
                            color="inherit"
                            onClick={() => setAlert(prev => ({ ...prev, open: false }))}
                        >
                            <CloseIcon fontSize="small" />
                        </IconButton>
                    }
                >
                    {alert.message}
                </Alert>
            </Snackbar>

            {/* Global Styles */}
            <style jsx>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
                .spin {
                    animation: spin 1s linear infinite;
                }
            `}</style>
        </Box>
    );
};

export default RoleManagement;