
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    Container,
    Typography,
    Button,
    Box,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Card,
    CardHeader,
    CardContent,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Chip,
    Grid,
    Alert,
    CircularProgress,
    IconButton,
    Divider,
    Stack,
    Switch,
    Zoom,
    Fade,
    alpha,
    useTheme,
    Collapse,
    Tooltip,
    Badge,
    Avatar,
    InputAdornment,
    Paper as MuiPaper,
    FormHelperText
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    ContentCopy as DuplicateIcon,
    ArrowForward as ArrowForwardIcon,
    PlayArrow as WorkflowIcon,
    CheckCircle as ActiveIcon,
    RadioButtonUnchecked as InactiveIcon,
    Warning as WarningIcon,
    Help as HelpIcon,
    AltRoute as TransitionIcon,
    Flag as FlagIcon,
    CheckCircle as CheckCircleIcon,
    Save as SaveIconAlt,
    ExpandMore as ExpandMoreIcon,
    ExpandLess as ExpandLessIcon,
    Settings as SettingsIcon,
    Storage as DatabaseIcon
} from '@mui/icons-material';
import api from '../services/api';

// Custom hooks
const useRoles = () => {
    const [roles, setRoles] = useState([]); // Initialize as empty array
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchRoles = async () => {
            try {
                const response = await api.get('/roles');
                console.log('Roles API response:', response.data); // Debug log

                // Ensure response.data is an array
                if (Array.isArray(response.data)) {
                    setRoles(response.data);
                } else if (response.data && typeof response.data === 'object') {
                    // If it's an object, check if it has a data property that's an array
                    if (Array.isArray(response.data.data)) {
                        setRoles(response.data.data);
                    } else {
                        // If it's a single object, wrap it in an array
                        setRoles([response.data]);
                    }
                } else {
                    setRoles([]);
                }
            } catch (error) {
                console.error('Error fetching roles:', error);
                setRoles([]);
                setError('Failed to load roles');
            } finally {
                setLoading(false);
            }
        };
        fetchRoles();
    }, []);

    return { roles, loading, error };
};

// New hook to fetch all Mongoose models
const useModels = () => {
    const [models, setModels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchModels = async () => {
            try {

                const response = await api.get('/workflow/models');

                // Ensure response.data is an array
                if (Array.isArray(response.data)) {
                    console.log('Models found:', response.data.length);
                    setModels(response.data);
                } else if (response.data && typeof response.data === 'object') {

                    if (Array.isArray(response.data.data)) {
                        console.log('Found data array with', response.data.data.length, 'items');
                        setModels(response.data.data);
                    } else {

                        setModels([response.data]);
                    }
                } else {
                    console.log('No models found, setting empty array');
                    setModels([]);
                }
            } catch (error) {

                setError(error.response?.data?.message || 'Failed to load models from server');
                setModels([]);
            } finally {
                setLoading(false);
            }
        };
        fetchModels();
    }, []);

    return { models, loading, error };
};
// Professional Status Chip Component
const StatusChip = ({ active }) => (
    <Chip
        icon={active ? <ActiveIcon /> : <InactiveIcon />}
        label={active ? 'Active' : 'Inactive'}
        color={active ? 'success' : 'default'}
        size="small"
        variant={active ? 'filled' : 'outlined'}
        sx={{
            fontWeight: 600,
            '& .MuiChip-icon': {
                fontSize: 16,
                color: active ? 'success.contrastText' : 'text.secondary'
            }
        }}
    />
);

// Professional Empty State Component
const EmptyState = ({ message, icon: Icon = WarningIcon, action }) => (
    <Fade in>
        <Box
            sx={{
                p: 6,
                textAlign: 'center',
                bgcolor: 'background.default',
                borderRadius: 3,
                border: '2px dashed',
                borderColor: 'divider',
                my: 2
            }}
        >
            <Icon sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
            <Typography color="textSecondary" variant="h6" gutterBottom>
                {message}
            </Typography>
            {action && (
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={action}
                    sx={{ mt: 2, textTransform: 'none', borderRadius: 2 }}
                    size="medium"
                >
                    States
                </Button>
            )}
        </Box>
    </Fade>
);

// Professional Info Tooltip
const InfoTooltip = ({ title, children }) => (
    <Box display="flex" alignItems="center" gap={0.5}>
        {children}
        <Tooltip title={title} arrow placement="top">
            <HelpIcon fontSize="small" sx={{ color: 'text.secondary', cursor: 'help', fontSize: 16 }} />
        </Tooltip>
    </Box>
);

const WorkflowAdmin = () => {
    const theme = useTheme();
    const { workflowId } = useParams();
    const navigate = useNavigate();
    const { roles, loading: rolesLoading } = useRoles();
    const { models, loading: modelsLoading, error: modelsError } = useModels();

    const [workflow, setWorkflow] = useState({
        workflow_name: '',
        document_type: '',
        is_active: true,
        workflow_state_field: 'workflow_state',
        states: [],
        transitions: []
    });

    const [loading, setLoading] = useState(false);
    // Set editing to true for new workflows (no workflowId)
    const [editing, setEditing] = useState(!workflowId);
    const [notification, setNotification] = useState({ type: null, message: '' });
    const [validationErrors, setValidationErrors] = useState({});
    const [expandedCards, setExpandedCards] = useState({
        details: true,
        states: true,
        transitions: true
    });

    // Helper to get role name by ID
    const getRoleNameById = (roleId) => {
        if (!roleId) return '';

        // Case 1: It's already a full role object with name
        if (typeof roleId === 'object' && roleId.name) {
            return roleId.name;
        }

        // Case 2: It's a MongoDB ObjectId object { "$oid": "..." }
        if (roleId && typeof roleId === 'object' && roleId.$oid) {
            const role = roles.find(r => r._id === roleId.$oid);
            return role ? role.name : '';
        }

        // Case 3: It's a string ID
        const role = roles.find(r => r._id === roleId);
        return role ? role.name : '';
    };

    // Helper to get role ID by name
    const getRoleIdByName = (roleName) => {
        if (!roleName) return null;
        const role = roles.find(r => r.name === roleName);
        return role ? role._id : null;
    };

    // Memoized values
    const stateOptions = useMemo(() =>
        workflow.states.map(s => ({
            value: s.state,
            label: s.state || 'Unnamed State',
            count: workflow.transitions.filter(t => t.state === s.state || t.next_state === s.state).length
        })),
        [workflow.states, workflow.transitions]
    );

    // Validation
    const validateWorkflow = useCallback(() => {
        const errors = {};

        if (!workflow.workflow_name?.trim()) {
            errors.workflow_name = 'Workflow name is required';
        }

        if (!workflow.document_type) {
            errors.document_type = 'Document type is required';
        }

        if (workflow.states.length === 0) {
            errors.states = 'At least one state is required';
        }

        const stateNames = new Set();
        workflow.states.forEach((state, index) => {
            if (!state.state?.trim()) {
                errors[`state_${index}`] = 'State name is required';
            } else if (stateNames.has(state.state)) {
                errors[`state_${index}`] = 'State name must be unique';
            } else {
                stateNames.add(state.state);
            }
        });

        workflow.transitions.forEach((transition, index) => {
            if (!transition.state) {
                errors[`transition_state_${index}`] = 'Source state is required';
            }
            if (!transition.action?.trim()) {
                errors[`transition_action_${index}`] = 'Action is required';
            }
            if (!transition.next_state) {
                errors[`transition_next_${index}`] = 'Next state is required';
            }
            if (transition.state && transition.next_state && transition.state === transition.next_state) {
                errors[`transition_self_${index}`] = 'Source and next state cannot be the same';
            }
        });

        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    }, [workflow]);

    // Data fetching - only if workflowId exists
    const fetchWorkflow = useCallback(async () => {
        if (!workflowId) {
            // For new workflows, we don't need to fetch
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const response = await api.get(`/workflow/definitions/${workflowId}`);

            if (response.data) {
                setWorkflow(response.data);
                // For existing workflows, set editing to false initially
                setEditing(false);
            }
        } catch (error) {
            console.error('Error fetching workflow:', error);
            setNotification({
                type: 'error',
                message: 'Failed to load workflow configuration'
            });
        } finally {
            setLoading(false);
        }
    }, [workflowId]);

    useEffect(() => {
        fetchWorkflow();
    }, [fetchWorkflow]);

    // State management
    const handleWorkflowChange = useCallback((field, value) => {
        setWorkflow(prev => ({ ...prev, [field]: value }));
        setValidationErrors(prev => ({ ...prev, [field]: null }));
    }, []);

    // Update handleStateChange to convert empty string to null
    const handleStateChange = useCallback((index, field, value) => {
        if (field === 'allow_edit') {
            // Convert empty string to null, otherwise keep the value
            const newValue = value === '' ? null : value;
            setWorkflow(prev => ({
                ...prev,
                states: prev.states.map((state, i) =>
                    i === index ? { ...state, [field]: newValue } : state
                )
            }));
        } else {
            setWorkflow(prev => ({
                ...prev,
                states: prev.states.map((state, i) =>
                    i === index ? { ...state, [field]: value } : state
                )
            }));
        }
    }, []);

    // Update handleTransitionChange similarly
    const handleTransitionChange = useCallback((index, field, value) => {
        if (field === 'allowed') {
            // Convert empty string to null, otherwise keep the value
            const newValue = value === '' ? null : value;
            setWorkflow(prev => ({
                ...prev,
                transitions: prev.transitions.map((transition, i) =>
                    i === index ? { ...transition, [field]: newValue } : transition
                )
            }));
        } else {
            setWorkflow(prev => ({
                ...prev,
                transitions: prev.transitions.map((transition, i) =>
                    i === index ? { ...transition, [field]: value } : transition
                )
            }));
        }
    }, []);
    const addState = useCallback(() => {
        setWorkflow(prev => ({
            ...prev,
            states: [...prev.states, {
                state: '',

                allow_edit: null // Single role, null for all roles
            }]
        }));
    }, []);

    const addTransition = useCallback(() => {
        setWorkflow(prev => ({
            ...prev,
            transitions: [...prev.transitions, {
                state: '',
                action: '',
                next_state: '',
                allowed: null // Single role, null for all roles
            }]
        }));
    }, []);

    const removeState = useCallback((index) => {
        const stateToRemove = workflow.states[index];

        if (workflow.transitions.some(t => t.state === stateToRemove.state || t.next_state === stateToRemove.state)) {
            setNotification({
                type: 'error',
                message: 'Cannot delete state that is used in transitions'
            });
            return;
        }

        setWorkflow(prev => ({
            ...prev,
            states: prev.states.filter((_, i) => i !== index)
        }));
    }, [workflow.states, workflow.transitions]);

    const removeTransition = useCallback((index) => {
        setWorkflow(prev => ({
            ...prev,
            transitions: prev.transitions.filter((_, i) => i !== index)
        }));
    }, []);

    const duplicateWorkflow = useCallback(() => {
        setWorkflow(prev => ({
            ...prev,
            workflow_name: `${prev.workflow_name} (Copy)`,
            is_active: false,
            _id: undefined // Remove ID to create new
        }));
        setEditing(true);
    }, []);

    const saveWorkflow = useCallback(async () => {
        if (!validateWorkflow()) {
            setNotification({
                type: 'error',
                message: 'Please fix validation errors before saving'
            });
            return;
        }

        try {
            const response = await api.post('/workflow/definitions', workflow);
            setNotification({
                type: 'success',
                message: 'Workflow saved successfully'
            });

            // Navigate to the workflow list for BOTH new and existing workflows
            setTimeout(() => {
                navigate('/workflow');
            }, 1500);

        } catch (error) {
            setNotification({
                type: 'error',
                message: error.response?.data?.message || 'Error saving workflow'
            });
        }
    }, [workflow, validateWorkflow, navigate]); // Removed fetchWorkflow and workflowId from dependencies

    const handleCancel = useCallback(() => {
        if (!workflowId) {
            // If it's a new workflow and user cancels, go back to list
            navigate('/workflow');
        } else {
            // If editing existing workflow, revert changes
            setEditing(false);
            setValidationErrors({});
            fetchWorkflow(); // Reload original data
        }
    }, [fetchWorkflow, workflowId, navigate]);

    const clearNotification = useCallback(() => {
        setNotification({ type: null, message: '' });
    }, []);

    const toggleCard = useCallback((card) => {
        setExpandedCards(prev => ({
            ...prev,
            [card]: !prev[card]
        }));
    }, []);

    if (loading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="600px"
                sx={{
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`
                }}
            >
                <Zoom in>
                    <Box textAlign="center">
                        <CircularProgress size={70} thickness={4} sx={{ color: theme.palette.primary.main }} />
                        <Typography variant="h6" color="textSecondary" sx={{ mt: 3, fontWeight: 500 }}>
                            Loading workflow configuration...
                        </Typography>
                    </Box>
                </Zoom>
            </Box>
        );
    }

    return (
        <Container maxWidth="lg" sx={{ py: 4 }}>
            {/* Header Section */}
            <Fade in>
                <MuiPaper
                    elevation={0}
                    sx={{
                        p: 3,
                        mb: 4,
                        bgcolor: 'background.paper',
                        borderRadius: 3,
                        border: '1px solid',
                        borderColor: 'divider',
                        transition: 'all 0.3s ease-in-out',
                        '&:hover': {
                            boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.15)}`,
                            borderColor: alpha(theme.palette.primary.main, 0.3)
                        }
                    }}
                >
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} md={8}>
                            <Box display="flex" alignItems="center" gap={3}>
                                <Avatar
                                    sx={{
                                        width: 70,
                                        height: 70,
                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                        color: 'primary.main',
                                        border: `2px solid ${alpha(theme.palette.primary.main, 0.2)}`
                                    }}
                                >
                                    <WorkflowIcon sx={{ fontSize: 40 }} />
                                </Avatar>
                                <Box>
                                    <Typography variant="h3" component="h1" sx={{ fontWeight: 700, letterSpacing: '-0.5px' }}>
                                        {!workflowId ? 'Create New Workflow' : 'Workflow Configuration'}
                                    </Typography>
                                    {!editing && workflow.workflow_name && (
                                        <Typography variant="h6" color="textSecondary" sx={{ mt: 0.5, fontWeight: 400 }}>
                                            {workflow.workflow_name}
                                        </Typography>
                                    )}
                                </Box>
                                {!editing && <StatusChip active={workflow.is_active} />}
                            </Box>
                        </Grid>
                        <Grid item xs={12} md={4}>
                            <Box display="flex" justifyContent="flex-end" gap={1.5}>
                                {!editing ? (
                                    <>
                                        {workflowId && ( // Only show duplicate for existing workflows
                                            <Button
                                                variant="outlined"
                                                startIcon={<DuplicateIcon />}
                                                onClick={duplicateWorkflow}
                                                sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
                                                size="large"
                                            >
                                                Duplicate
                                            </Button>
                                        )}
                                        <Button
                                            variant="contained"
                                            startIcon={<EditIcon />}
                                            onClick={() => setEditing(true)}
                                            sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
                                            size="large"
                                        >
                                            Edit Workflow
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button
                                            variant="contained"
                                            color="success"
                                            startIcon={<SaveIcon />}
                                            onClick={saveWorkflow}
                                            sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
                                            size="large"
                                        >
                                            Save Changes
                                        </Button>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            startIcon={<CancelIcon />}
                                            onClick={handleCancel}
                                            sx={{ textTransform: 'none', borderRadius: 2, px: 3 }}
                                            size="large"
                                        >
                                            Cancel
                                        </Button>
                                    </>
                                )}
                            </Box>
                        </Grid>
                    </Grid>

                    {/* Quick Stats - Only show for existing workflows */}
                    {!editing && workflowId && (
                        <Box sx={{ mt: 3, pt: 3, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                                            <FlagIcon />
                                        </Avatar>
                                        <Box>
                                            <Typography variant="h6" sx={{ fontWeight: 700 }}>{workflow.states.length}</Typography>
                                            <Typography variant="body2" color="textSecondary">States</Typography>
                                        </Box>
                                    </Box>
                                </Grid>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                            <TransitionIcon />
                                        </Avatar>
                                        <Box>
                                            <Typography variant="h6" sx={{ fontWeight: 700 }}>{workflow.transitions.length}</Typography>
                                            <Typography variant="body2" color="textSecondary">Transitions</Typography>
                                        </Box>
                                    </Box>
                                </Grid>


                            </Grid>
                        </Box>
                    )}
                </MuiPaper>
            </Fade>

            {/* Notifications */}
            <Collapse in={!!notification.message}>
                <Alert
                    severity={notification.type || 'info'}
                    onClose={clearNotification}
                    sx={{ mb: 3, borderRadius: 2 }}
                    variant="filled"
                    action={
                        <IconButton color="inherit" size="small" onClick={clearNotification}>
                            <CancelIcon fontSize="small" />
                        </IconButton>
                    }
                >
                    {notification.message}
                </Alert>
            </Collapse>

            {/* Always show edit mode for new workflows */}
            {(editing || !workflowId) ? (
                // Edit Mode - Vertical Layout
                <Stack spacing={4}>
                    {/* Workflow Details Card */}
                    <Fade in timeout={300}>
                        <Card
                            elevation={0}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 3,
                                overflow: 'hidden',
                                transition: 'all 0.2s',
                                '&:hover': {
                                    borderColor: alpha(theme.palette.primary.main, 0.3),
                                    boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.1)}`
                                }
                            }}
                        >
                            <CardHeader
                                avatar={
                                    <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                                        <SettingsIcon />
                                    </Avatar>
                                }
                                title={
                                    <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                        Workflow Details
                                    </Typography>
                                }
                                subheader="Basic configuration settings for the workflow"
                                action={
                                    <IconButton onClick={() => toggleCard('details')}>
                                        {expandedCards.details ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                    </IconButton>
                                }
                                sx={{
                                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                                    borderBottom: expandedCards.details ? `1px solid ${alpha(theme.palette.divider, 0.5)}` : 'none'
                                }}
                            />
                            <Collapse in={expandedCards.details}>
                                <CardContent sx={{ p: 3 }}>
                                    <Grid container spacing={3}>
                                        <Grid item xs={12} md={6}>
                                            <TextField
                                                fullWidth
                                                label="Workflow Name"
                                                value={workflow.workflow_name}
                                                onChange={(e) => handleWorkflowChange('workflow_name', e.target.value)}
                                                error={!!validationErrors.workflow_name}
                                                helperText={validationErrors.workflow_name || "Unique identifier for this workflow"}
                                                variant="outlined"
                                                size="medium"
                                                required
                                                InputProps={{
                                                    startAdornment: (
                                                        <InputAdornment position="start">
                                                            <WorkflowIcon color="action" />
                                                        </InputAdornment>
                                                    ),
                                                }}
                                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                                            />
                                        </Grid>

                                        {/* Document Type Dropdown */}
                                        <Grid item xs={12} md={6}>
                                            <FormControl
                                                fullWidth
                                                error={!!validationErrors.document_type || !!modelsError}
                                            >
                                                <InputLabel>
                                                    {modelsLoading ? 'Loading models...' : 'Document Type (Model)'}
                                                </InputLabel>
                                                <Select
                                                    value={workflow.document_type}
                                                    onChange={(e) => handleWorkflowChange('document_type', e.target.value)}
                                                    label={modelsLoading ? 'Loading models...' : 'Document Type (Model)'}
                                                    sx={{ borderRadius: 2 }}
                                                    disabled={modelsLoading}
                                                    required
                                                >
                                                    {modelsLoading ? (
                                                        <MenuItem disabled>
                                                            <Box display="flex" alignItems="center" gap={1}>
                                                                <CircularProgress size={20} />
                                                                <span>Loading available models...</span>
                                                            </Box>
                                                        </MenuItem>
                                                    ) : modelsError ? (
                                                        <MenuItem disabled>
                                                            <Typography color="error">{modelsError}</Typography>
                                                        </MenuItem>
                                                    ) : models.length === 0 ? (
                                                        <MenuItem disabled>
                                                            <Typography color="textSecondary">No models found</Typography>
                                                        </MenuItem>
                                                    ) : (
                                                        models.map((model) => (
                                                            <MenuItem key={model._id} value={model.name}>
                                                                <Box display="flex" alignItems="center" gap={1}>
                                                                    <DatabaseIcon fontSize="small" color="primary" />
                                                                    <Typography>{model.name}</Typography>
                                                                    <Typography variant="caption" color="textSecondary">
                                                                        ({model.collectionName})
                                                                    </Typography>
                                                                </Box>
                                                            </MenuItem>
                                                        ))
                                                    )}
                                                </Select>
                                                {modelsError && (
                                                    <FormHelperText error>{modelsError}</FormHelperText>
                                                )}
                                                {validationErrors.document_type && (
                                                    <FormHelperText error>{validationErrors.document_type}</FormHelperText>
                                                )}
                                                {workflow.document_type && !modelsError && (
                                                    <FormHelperText>
                                                        This workflow will apply to all <strong>{workflow.document_type}</strong> documents
                                                    </FormHelperText>
                                                )}
                                            </FormControl>
                                        </Grid>

                                        {/* Show selected model details */}
                                        {workflow.document_type && !modelsError && (
                                            <Grid item xs={12}>
                                                <Alert
                                                    severity="info"
                                                    sx={{
                                                        borderRadius: 2,
                                                        bgcolor: alpha(theme.palette.info.main, 0.05),
                                                        border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`
                                                    }}
                                                    icon={<DatabaseIcon />}
                                                >
                                                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                        Selected Model: {workflow.document_type}
                                                    </Typography>
                                                    <Typography variant="body2" color="textSecondary">
                                                        This workflow will be used for all {workflow.document_type} documents in the system.
                                                        {models.find(m => m.name === workflow.document_type)?.schemaFields && (
                                                            <> Available fields: {
                                                                models.find(m => m.name === workflow.document_type)?.schemaFields.slice(0, 5).join(', ')
                                                            }{models.find(m => m.name === workflow.document_type)?.schemaFields.length > 5 ? '...' : ''}</>
                                                        )}
                                                    </Typography>
                                                </Alert>
                                            </Grid>
                                        )}

                                        <Grid item xs={12}>
                                            <TextField
                                                fullWidth
                                                label="Workflow State Field"
                                                value={workflow.workflow_state_field}
                                                onChange={(e) => handleWorkflowChange('workflow_state_field', e.target.value)}
                                                helperText="Field name that stores the workflow state in your document"
                                                variant="outlined"
                                                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                                            />
                                        </Grid>
                                    </Grid>

                                    <MuiPaper
                                        variant="outlined"
                                        sx={{
                                            mt: 3,
                                            p: 3,
                                            bgcolor: 'background.default',
                                            borderRadius: 2
                                        }}
                                    >
                                        <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                                            Workflow Settings
                                        </Typography>
                                        <Stack spacing={2}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                                <Box>
                                                    <Typography variant="subtitle2">Is Active</Typography>
                                                    <Typography variant="caption" color="textSecondary">
                                                        When active, this workflow will be applied to new documents
                                                    </Typography>
                                                </Box>
                                                <Switch
                                                    checked={workflow.is_active}
                                                    onChange={(e) => handleWorkflowChange('is_active', e.target.checked)}
                                                    color="success"
                                                />
                                            </Box>

                                            <Divider />

                                            <Divider />


                                        </Stack>
                                    </MuiPaper>
                                </CardContent>
                            </Collapse>
                        </Card>
                    </Fade>

                    {/* States Card */}
                    <Fade in timeout={400}>
                        <Card
                            elevation={0}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 3,
                                overflow: 'hidden',
                                transition: 'all 0.2s',
                                '&:hover': {
                                    borderColor: alpha(theme.palette.primary.main, 0.3),
                                    boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.1)}`
                                }
                            }}
                        >
                            <CardHeader
                                avatar={
                                    <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                                        <FlagIcon />
                                    </Avatar>
                                }
                                title={
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                            States
                                        </Typography>
                                        <Chip
                                            label={`${workflow.states.length} states`}
                                            size="small"
                                            color="primary"
                                            variant="outlined"
                                            sx={{ fontWeight: 500 }}
                                        />
                                    </Box>
                                }
                                subheader="Define all possible states in the workflow. Each state represents a stage in the document lifecycle."
                                action={
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Button
                                            variant="contained"
                                            startIcon={<AddIcon />}
                                            onClick={addState}
                                            size="medium"
                                            sx={{ textTransform: 'none', borderRadius: 2 }}
                                        >
                                            Add State
                                        </Button>
                                        <IconButton onClick={() => toggleCard('states')}>
                                            {expandedCards.states ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                        </IconButton>
                                    </Box>
                                }
                                sx={{
                                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                                    borderBottom: expandedCards.states ? `1px solid ${alpha(theme.palette.divider, 0.5)}` : 'none'
                                }}
                            />
                            <Collapse in={expandedCards.states}>
                                <CardContent sx={{ p: 0 }}>
                                    {workflow.states.length === 0 ? (
                                        <EmptyState
                                            message="No states defined. Click 'Add State' to create your first workflow state."
                                            icon={FlagIcon}
                                            action={addState}
                                        />
                                    ) : (
                                        <>
                                            <TableContainer
                                                id="states-table-container"
                                                sx={{
                                                    maxHeight: 500,
                                                    '&::-webkit-scrollbar': {
                                                        width: 8,
                                                        height: 8,
                                                    },
                                                    '&::-webkit-scrollbar-track': {
                                                        background: '#f1f1f1',
                                                        borderRadius: 4,
                                                    },
                                                    '&::-webkit-scrollbar-thumb': {
                                                        background: '#888',
                                                        borderRadius: 4,
                                                        '&:hover': {
                                                            background: '#555',
                                                        },
                                                    },
                                                }}
                                            >
                                                <Table stickyHeader>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell width={70} sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>#</TableCell>
                                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>State</TableCell>

                                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>Allow Edit</TableCell>
                                                            <TableCell width={100} align="right" sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>Actions</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {workflow.states.map((state, index) => {
                                                            const transitionCount = workflow.transitions.filter(t => t.state === state.state || t.next_state === state.state).length;
                                                            const hasError = validationErrors[`state_${index}`];

                                                            return (
                                                                <TableRow
                                                                    key={index}
                                                                    sx={{
                                                                        '&:hover': {
                                                                            bgcolor: alpha(theme.palette.primary.main, 0.04)
                                                                        },
                                                                        ...(hasError && {
                                                                            bgcolor: alpha(theme.palette.error.main, 0.04),
                                                                            '&:hover': {
                                                                                bgcolor: alpha(theme.palette.error.main, 0.08)
                                                                            }
                                                                        }),
                                                                        transition: 'background-color 0.2s'
                                                                    }}
                                                                >
                                                                    <TableCell>
                                                                        <Badge
                                                                            color="primary"
                                                                            badgeContent={transitionCount}
                                                                            sx={{
                                                                                '& .MuiBadge-badge': {
                                                                                    fontSize: 10,
                                                                                    right: -5,
                                                                                    top: 5
                                                                                }
                                                                            }}
                                                                        >
                                                                            <Avatar
                                                                                sx={{
                                                                                    width: 32,
                                                                                    height: 32,
                                                                                    fontSize: 14,
                                                                                    bgcolor: hasError
                                                                                        ? alpha(theme.palette.error.main, 0.1)
                                                                                        : alpha(theme.palette.primary.main, 0.1),
                                                                                    color: hasError
                                                                                        ? 'error.main'
                                                                                        : 'primary.main',
                                                                                    fontWeight: 600
                                                                                }}
                                                                            >
                                                                                {index + 1}
                                                                            </Avatar>
                                                                        </Badge>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <TextField
                                                                            size="small"
                                                                            value={state.state}
                                                                            onChange={(e) => handleStateChange(index, 'state', e.target.value)}
                                                                            placeholder="e.g., Open"
                                                                            error={hasError}
                                                                            fullWidth
                                                                            variant="outlined"
                                                                            sx={{
                                                                                '& .MuiOutlinedInput-root': {
                                                                                    borderRadius: 2,
                                                                                    fontSize: '0.9rem'
                                                                                }
                                                                            }}
                                                                        />
                                                                    </TableCell>

                                                                    <TableCell>
                                                                        <FormControl fullWidth size="small">
                                                                            <Select
                                                                                value={
                                                                                    // If it's a role object with _id, use that
                                                                                    state.allow_edit && typeof state.allow_edit === 'object' && state.allow_edit._id
                                                                                        ? state.allow_edit._id
                                                                                        // If it's a MongoDB ObjectId object
                                                                                        : state.allow_edit && typeof state.allow_edit === 'object' && state.allow_edit.$oid
                                                                                            ? state.allow_edit.$oid
                                                                                            // If it's a string ID
                                                                                            : state.allow_edit || ''
                                                                                }
                                                                                onChange={(e) => handleStateChange(index, 'allow_edit', e.target.value)}
                                                                                displayEmpty
                                                                                sx={{
                                                                                    borderRadius: 2,
                                                                                    fontSize: '0.9rem'
                                                                                }}
                                                                                disabled={rolesLoading}
                                                                            >
                                                                                <MenuItem value="">
                                                                                    <em>All Roles</em>
                                                                                </MenuItem>
                                                                                {roles.map((role) => (
                                                                                    <MenuItem key={role._id} value={role._id}>
                                                                                        {role.name}
                                                                                    </MenuItem>
                                                                                ))}
                                                                            </Select>
                                                                        </FormControl>
                                                                    </TableCell>
                                                                    <TableCell align="right">
                                                                        <Tooltip title="Delete state" arrow>
                                                                            <IconButton
                                                                                color="error"
                                                                                size="small"
                                                                                onClick={() => removeState(index)}
                                                                                sx={{
                                                                                    '&:hover': {
                                                                                        bgcolor: alpha(theme.palette.error.main, 0.1)
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <DeleteIcon />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>

                                            {/* Add Row Button */}
                                            <Box sx={{ p: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`, bgcolor: 'background.default' }}>
                                                <Button
                                                    startIcon={<AddIcon />}
                                                    onClick={addState}
                                                    size="medium"
                                                    variant="text"
                                                    sx={{
                                                        textTransform: 'none',
                                                        color: 'primary.main',
                                                        fontWeight: 500,
                                                        '&:hover': {
                                                            bgcolor: alpha(theme.palette.primary.main, 0.04)
                                                        }
                                                    }}
                                                >
                                                    Add Another State
                                                </Button>
                                            </Box>
                                        </>
                                    )}
                                </CardContent>
                            </Collapse>
                        </Card>
                    </Fade>

                    {/* Transitions Card */}
                    <Fade in timeout={500}>
                        <Card
                            elevation={0}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 3,
                                overflow: 'hidden',
                                transition: 'all 0.2s',
                                '&:hover': {
                                    borderColor: alpha(theme.palette.info.main, 0.3),
                                    boxShadow: `0 4px 20px ${alpha(theme.palette.info.main, 0.1)}`
                                }
                            }}
                        >
                            <CardHeader
                                avatar={
                                    <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                        <TransitionIcon />
                                    </Avatar>
                                }
                                title={
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                            Transitions
                                        </Typography>
                                        <Chip
                                            label={`${workflow.transitions.length} rules`}
                                            size="small"
                                            color="info"
                                            variant="outlined"
                                            sx={{ fontWeight: 500 }}
                                        />
                                    </Box>
                                }
                                subheader="Define how states transition from one to another. Each transition represents an action that moves a document to a new state."
                                action={
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <Button
                                            variant="contained"
                                            color="info"
                                            startIcon={<AddIcon />}
                                            onClick={addTransition}
                                            size="medium"
                                            sx={{ textTransform: 'none', borderRadius: 2 }}
                                        >
                                            Add Rule
                                        </Button>
                                        <IconButton onClick={() => toggleCard('transitions')}>
                                            {expandedCards.transitions ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                                        </IconButton>
                                    </Box>
                                }
                                sx={{
                                    bgcolor: alpha(theme.palette.info.main, 0.02),
                                    borderBottom: expandedCards.transitions ? `1px solid ${alpha(theme.palette.divider, 0.5)}` : 'none'
                                }}
                            />
                            <Collapse in={expandedCards.transitions}>
                                <CardContent sx={{ p: 0 }}>
                                    {workflow.transitions.length === 0 ? (
                                        <EmptyState
                                            message="No transition rules defined. Add rules to connect your workflow states."
                                            icon={TransitionIcon}
                                            action={addTransition}
                                        />
                                    ) : (
                                        <>
                                            <TableContainer
                                                id="transitions-table-container"
                                                sx={{
                                                    maxHeight: 500,
                                                    '&::-webkit-scrollbar': {
                                                        width: 8,
                                                        height: 8,
                                                    },
                                                    '&::-webkit-scrollbar-track': {
                                                        background: '#f1f1f1',
                                                        borderRadius: 4,
                                                    },
                                                    '&::-webkit-scrollbar-thumb': {
                                                        background: '#888',
                                                        borderRadius: 4,
                                                        '&:hover': {
                                                            background: '#555',
                                                        },
                                                    },
                                                }}
                                            >
                                                <Table stickyHeader>
                                                    <TableHead>
                                                        <TableRow>
                                                            <TableCell width={60} sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>#</TableCell>
                                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>State</TableCell>
                                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>Action</TableCell>
                                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>Next State</TableCell>
                                                            <TableCell sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>Allowed</TableCell>
                                                            <TableCell width={80} align="right" sx={{ fontWeight: 700, bgcolor: 'background.paper' }}>Actions</TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {workflow.transitions.map((transition, index) => {
                                                            const hasError = validationErrors[`transition_state_${index}`] ||
                                                                validationErrors[`transition_action_${index}`] ||
                                                                validationErrors[`transition_next_${index}`] ||
                                                                validationErrors[`transition_self_${index}`];

                                                            return (
                                                                <TableRow
                                                                    key={index}
                                                                    sx={{
                                                                        '&:hover': {
                                                                            bgcolor: alpha(theme.palette.info.main, 0.04)
                                                                        },
                                                                        ...(hasError && {
                                                                            bgcolor: alpha(theme.palette.error.main, 0.04),
                                                                            '&:hover': {
                                                                                bgcolor: alpha(theme.palette.error.main, 0.08)
                                                                            }
                                                                        }),
                                                                        transition: 'background-color 0.2s'
                                                                    }}
                                                                >
                                                                    <TableCell>
                                                                        <Avatar
                                                                            sx={{
                                                                                width: 28,
                                                                                height: 28,
                                                                                fontSize: 13,
                                                                                bgcolor: hasError
                                                                                    ? alpha(theme.palette.error.main, 0.1)
                                                                                    : alpha(theme.palette.info.main, 0.1),
                                                                                color: hasError
                                                                                    ? 'error.main'
                                                                                    : 'info.main',
                                                                                fontWeight: 600
                                                                            }}
                                                                        >
                                                                            {index + 1}
                                                                        </Avatar>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <FormControl fullWidth size="small" error={!!validationErrors[`transition_state_${index}`]}>
                                                                            <Select
                                                                                value={transition.state}
                                                                                onChange={(e) => handleTransitionChange(index, 'state', e.target.value)}
                                                                                displayEmpty
                                                                                sx={{
                                                                                    borderRadius: 2,
                                                                                    fontSize: '0.9rem',
                                                                                    minWidth: 120
                                                                                }}
                                                                            >
                                                                                <MenuItem value="">
                                                                                    <em>Select</em>
                                                                                </MenuItem>
                                                                                {stateOptions.map(option => (
                                                                                    <MenuItem key={option.value} value={option.value}>
                                                                                        {option.label}
                                                                                    </MenuItem>
                                                                                ))}
                                                                            </Select>
                                                                        </FormControl>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <TextField
                                                                            size="small"
                                                                            value={transition.action}
                                                                            onChange={(e) => handleTransitionChange(index, 'action', e.target.value)}
                                                                            placeholder="e.g., Approve"
                                                                            error={!!validationErrors[`transition_action_${index}`]}
                                                                            fullWidth
                                                                            variant="outlined"
                                                                            sx={{
                                                                                borderRadius: 2,
                                                                                '& .MuiOutlinedInput-root': {
                                                                                    fontSize: '0.9rem'
                                                                                }
                                                                            }}
                                                                            InputProps={{
                                                                                startAdornment: (
                                                                                    <InputAdornment position="start">
                                                                                        <ArrowForwardIcon fontSize="small" color="action" />
                                                                                    </InputAdornment>
                                                                                ),
                                                                            }}
                                                                        />
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <FormControl fullWidth size="small" error={!!validationErrors[`transition_next_${index}`]}>
                                                                            <Select
                                                                                value={transition.next_state}
                                                                                onChange={(e) => handleTransitionChange(index, 'next_state', e.target.value)}
                                                                                displayEmpty
                                                                                sx={{
                                                                                    borderRadius: 2,
                                                                                    fontSize: '0.9rem',
                                                                                    minWidth: 120
                                                                                }}
                                                                            >
                                                                                <MenuItem value="">
                                                                                    <em>Select</em>
                                                                                </MenuItem>
                                                                                {stateOptions.map(option => (
                                                                                    <MenuItem key={option.value} value={option.value}>
                                                                                        {option.label}
                                                                                    </MenuItem>
                                                                                ))}
                                                                            </Select>
                                                                        </FormControl>
                                                                    </TableCell>
                                                                    <TableCell>
                                                                        <FormControl fullWidth size="small">
                                                                            <Select
                                                                                value={
                                                                                    // If it's a role object with _id, use that
                                                                                    transition.allowed && typeof transition.allowed === 'object' && transition.allowed._id
                                                                                        ? transition.allowed._id
                                                                                        // If it's a MongoDB ObjectId object
                                                                                        : transition.allowed && typeof transition.allowed === 'object' && transition.allowed.$oid
                                                                                            ? transition.allowed.$oid
                                                                                            // If it's a string ID
                                                                                            : transition.allowed || ''
                                                                                }
                                                                                onChange={(e) => handleTransitionChange(index, 'allowed', e.target.value)}
                                                                                displayEmpty
                                                                                sx={{
                                                                                    borderRadius: 2,
                                                                                    fontSize: '0.9rem'
                                                                                }}
                                                                                disabled={rolesLoading}
                                                                            >
                                                                                <MenuItem value="">
                                                                                    <em>All Roles</em>
                                                                                </MenuItem>
                                                                                {roles.map((role) => (
                                                                                    <MenuItem key={role._id} value={role._id}>
                                                                                        {role.name}
                                                                                    </MenuItem>
                                                                                ))}
                                                                            </Select>
                                                                        </FormControl>
                                                                    </TableCell>
                                                                    <TableCell align="right">
                                                                        <Tooltip title="Delete rule" arrow>
                                                                            <IconButton
                                                                                color="error"
                                                                                size="small"
                                                                                onClick={() => removeTransition(index)}
                                                                                sx={{
                                                                                    '&:hover': {
                                                                                        bgcolor: alpha(theme.palette.error.main, 0.1)
                                                                                    }
                                                                                }}
                                                                            >
                                                                                <DeleteIcon />
                                                                            </IconButton>
                                                                        </Tooltip>
                                                                    </TableCell>
                                                                </TableRow>
                                                            );
                                                        })}
                                                    </TableBody>
                                                </Table>
                                            </TableContainer>

                                            {/* Add Row Button */}
                                            <Box sx={{ p: 2, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`, bgcolor: 'background.default' }}>
                                                <Button
                                                    startIcon={<AddIcon />}
                                                    onClick={addTransition}
                                                    size="medium"
                                                    variant="text"
                                                    color="info"
                                                    sx={{
                                                        textTransform: 'none',
                                                        fontWeight: 500,
                                                        '&:hover': {
                                                            bgcolor: alpha(theme.palette.info.main, 0.04)
                                                        }
                                                    }}
                                                >
                                                    Add Another Rule
                                                </Button>
                                            </Box>
                                        </>
                                    )}
                                </CardContent>
                            </Collapse>
                        </Card>
                    </Fade>
                </Stack>
            ) : (
                // View Mode - Professional Summary (only for existing workflows)
                <Fade in>
                    <Stack spacing={4}>
                        {/* States Summary Card */}
                        <Card
                            elevation={0}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 3,
                                overflow: 'hidden'
                            }}
                        >
                            <CardHeader
                                avatar={
                                    <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: 'primary.main' }}>
                                        <FlagIcon />
                                    </Avatar>
                                }
                                title={
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                            States
                                        </Typography>
                                        <Chip
                                            label={`${workflow.states.length} states`}
                                            size="small"
                                            color="primary"
                                            variant="filled"
                                            sx={{ fontWeight: 500 }}
                                        />
                                    </Box>
                                }
                                subheader="List of all workflow states and their configurations"
                                sx={{
                                    bgcolor: alpha(theme.palette.primary.main, 0.02),
                                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`
                                }}
                            />
                            <CardContent>
                                <TableContainer
                                    component={MuiPaper}
                                    variant="outlined"
                                    sx={{
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        '& .MuiTable-root': {
                                            borderCollapse: 'separate',
                                            borderSpacing: 0
                                        }
                                    }}
                                >
                                    <Table>
                                        <TableHead sx={{ bgcolor: 'background.default' }}>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>State</TableCell>
                                             
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Editors</TableCell>
                                                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Transitions</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {workflow.states.map((state, index) => {
                                                const incomingCount = workflow.transitions.filter(t => t.next_state === state.state).length;
                                                const outgoingCount = workflow.transitions.filter(t => t.state === state.state).length;

                                                return (
                                                    <TableRow
                                                        key={index}
                                                        hover
                                                        sx={{
                                                            '&:last-child td': { borderBottom: 0 },
                                                            transition: 'background-color 0.2s'
                                                        }}
                                                    >
                                                        <TableCell>
                                                            <Box display="flex" alignItems="center" gap={1.5}>
                                                                <Avatar
                                                                    sx={{
                                                                        width: 32,
                                                                        height: 32,
                                                                        fontSize: 14,
                                                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                                        color: 'primary.main',
                                                                        fontWeight: 600
                                                                    }}
                                                                >
                                                                    {index + 1}
                                                                </Avatar>
                                                                <Chip
                                                                    label={state.state}
                                                                    size="small"
                                                                    color="primary"
                                                                    variant="filled"
                                                                    sx={{
                                                                        fontWeight: 600,
                                                                        minWidth: 100
                                                                    }}
                                                                />
                                                            </Box>
                                                        </TableCell>



                                                        <TableCell>
                                                            {state.allow_edit ? (
                                                                <Chip
                                                                    label={getRoleNameById(state.allow_edit)}
                                                                    size="small"
                                                                    sx={{
                                                                        height: 24,
                                                                        bgcolor: alpha(theme.palette.primary.main, 0.1),
                                                                        color: 'primary.main',
                                                                        '& .MuiChip-label': { px: 1 },
                                                                        fontSize: '0.8rem'
                                                                    }}
                                                                />
                                                            ) : (
                                                                <Chip label="All roles" size="small" variant="outlined" sx={{ height: 24 }} />
                                                            )}
                                                        </TableCell>
                                                        <TableCell align="right">
                                                            <Box display="flex" alignItems="center" justifyContent="flex-end" gap={1}>
                                                                <Tooltip title="Incoming transitions" arrow>
                                                                    <Chip
                                                                        icon={<ArrowForwardIcon sx={{ transform: 'rotate(180deg)' }} />}
                                                                        label={incomingCount}
                                                                        size="small"
                                                                        color="info"
                                                                        variant="outlined"
                                                                        sx={{ fontWeight: 600 }}
                                                                    />
                                                                </Tooltip>
                                                                <Tooltip title="Outgoing transitions" arrow>
                                                                    <Chip
                                                                        icon={<ArrowForwardIcon />}
                                                                        label={outgoingCount}
                                                                        size="small"
                                                                        color="success"
                                                                        variant="outlined"
                                                                        sx={{ fontWeight: 600 }}
                                                                    />
                                                                </Tooltip>
                                                            </Box>
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </CardContent>
                        </Card>

                        {/* Transitions Summary Card */}
                        <Card
                            elevation={0}
                            sx={{
                                border: '1px solid',
                                borderColor: 'divider',
                                borderRadius: 3,
                                overflow: 'hidden'
                            }}
                        >
                            <CardHeader
                                avatar={
                                    <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: 'info.main' }}>
                                        <TransitionIcon />
                                    </Avatar>
                                }
                                title={
                                    <Box display="flex" alignItems="center" gap={2}>
                                        <Typography variant="h5" sx={{ fontWeight: 600 }}>
                                            Transitions
                                        </Typography>
                                        <Chip
                                            label={`${workflow.transitions.length} rules`}
                                            size="small"
                                            color="info"
                                            variant="filled"
                                            sx={{ fontWeight: 500 }}
                                        />
                                    </Box>
                                }
                                subheader="List of all transition rules between states"
                                sx={{
                                    bgcolor: alpha(theme.palette.info.main, 0.02),
                                    borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`
                                }}
                            />
                            <CardContent>
                                <TableContainer
                                    component={MuiPaper}
                                    variant="outlined"
                                    sx={{
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        '& .MuiTable-root': {
                                            borderCollapse: 'separate',
                                            borderSpacing: 0
                                        }
                                    }}
                                >
                                    <Table>
                                        <TableHead sx={{ bgcolor: 'background.default' }}>
                                            <TableRow>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }} width={60}>#</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>From</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Action</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>To</TableCell>
                                                <TableCell sx={{ fontWeight: 700, fontSize: '0.95rem' }}>Allowed Roles</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {workflow.transitions.map((transition, index) => (
                                                <TableRow
                                                    key={index}
                                                    hover
                                                    sx={{
                                                        '&:last-child td': { borderBottom: 0 },
                                                        transition: 'background-color 0.2s'
                                                    }}
                                                >
                                                    <TableCell>
                                                        <Avatar
                                                            sx={{
                                                                width: 28,
                                                                height: 28,
                                                                fontSize: 13,
                                                                bgcolor: alpha(theme.palette.info.main, 0.1),
                                                                color: 'info.main',
                                                                fontWeight: 600
                                                            }}
                                                        >
                                                            {index + 1}
                                                        </Avatar>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={transition.state || 'Any'}
                                                            size="small"
                                                            variant="outlined"
                                                            color="primary"
                                                            sx={{ fontWeight: 500, minWidth: 100 }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            icon={<ArrowForwardIcon />}
                                                            label={transition.action}
                                                            size="small"
                                                            color="info"
                                                            variant="filled"
                                                            sx={{
                                                                fontWeight: 500,
                                                                '& .MuiChip-icon': { fontSize: 16 }
                                                            }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Chip
                                                            label={transition.next_state}
                                                            size="small"
                                                            color="success"
                                                            variant="filled"
                                                            sx={{ fontWeight: 500, minWidth: 100 }}
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        {transition.allowed ? (
                                                            <Chip
                                                                label={getRoleNameById(transition.allowed)}
                                                                size="small"
                                                                sx={{
                                                                    height: 24,
                                                                    bgcolor: alpha(theme.palette.info.main, 0.1),
                                                                    color: 'info.main',
                                                                    '& .MuiChip-label': { px: 1 },
                                                                    fontSize: '0.8rem'
                                                                }}
                                                            />
                                                        ) : (
                                                            <Chip label="All roles" size="small" variant="outlined" sx={{ height: 24 }} />
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </CardContent>
                        </Card>
                    </Stack>
                </Fade>
            )}
        </Container>
    );
};

export default WorkflowAdmin;