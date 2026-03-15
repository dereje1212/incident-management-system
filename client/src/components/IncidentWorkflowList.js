

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Container,
    Paper,
    Typography,
    Button,
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Card,
    CardHeader,
    CardContent,
    Chip,
    Grid,
    Alert,
    CircularProgress,
    IconButton,
    Stack,
    alpha,
    useTheme,
    Tooltip,
    Avatar,
    InputAdornment,
    TextField,
    InputLabel,
    Select,
    MenuItem,
    FormControl,
    FormHelperText
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    ContentCopy as DuplicateIcon,
    PlayArrow as WorkflowIcon,
    CheckCircle as ActiveIcon,
    RadioButtonUnchecked as InactiveIcon,
    Search as SearchIcon,
    Clear as ClearIcon,
    Flag as FlagIcon,
    AltRoute as TransitionIcon,
    Storage as DatabaseIcon,
    Visibility as ViewIcon
} from '@mui/icons-material';
import api from '../services/api';

// Status Chip Component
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
                fontSize: 16
            }
        }}
    />
);

// Loading State Component
const LoadingState = () => (
    <Box
        display="flex"
        justifyContent="center"
        alignItems="center"
        minHeight="400px"
    >
        <CircularProgress />
    </Box>
);

// Empty State Component
const EmptyState = ({ onAdd }) => (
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
        <WorkflowIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2, opacity: 0.5 }} />
        <Typography color="textSecondary" variant="h6" gutterBottom>
            No workflows found
        </Typography>
        <Typography color="textSecondary" variant="body2" sx={{ mb: 3 }}>
            Create your first workflow to get started
        </Typography>
        <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAdd}
            sx={{ textTransform: 'none', borderRadius: 2 }}
        >
            Create Workflow
        </Button>
    </Box>
);

const WorkflowListView = () => {
    const theme = useTheme();
    const navigate = useNavigate();

    const [workflows, setWorkflows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterDocumentType, setFilterDocumentType] = useState('all');
    const [documentTypes, setDocumentTypes] = useState([]);
    const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null, name: '' });
    const [selectedWorkflow, setSelectedWorkflow] = useState(null);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [success, setSuccess] = useState(false);
    // Fetch workflows
    const fetchWorkflows = async () => {
        try {
            setLoading(true);
            const response = await api.get('/workflow/definitions');

            let workflowsData = [];
            if (Array.isArray(response.data)) {
                workflowsData = response.data;
            } else if (response.data && Array.isArray(response.data.data)) {
                workflowsData = response.data.data;
            }

            setWorkflows(workflowsData);

            // Extract unique document types for filter
            const types = [...new Set(workflowsData.map(w => w.document_type).filter(Boolean))];
            setDocumentTypes(types);

        } catch (error) {
            console.error('Error fetching workflows:', error);
            setError('Failed to load workflows');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkflows();
    }, []);

    // Handle delete
    const handleDelete = async () => {
        try {
            await api.delete(`/workflow/definitions/${deleteDialog.id}`);
            setWorkflows(workflows.filter(w => w._id !== deleteDialog.id));
            setDeleteDialog({ open: false, id: null, name: '' });
        } catch (error) {
            console.error("Delete Error:", error.response?.data || error.message);
            setError('Failed to delete workflow');
        }
    };
    const handleEdit = async (id) => {
        setLoading(true);
        setError(null);

        try {
            const response = await api.get(`/workflow/definitions/${id}`, {
                params: {
                    timestamp: Date.now() // Prevent caching
                },
                headers: {
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                    'Pragma': 'no-cache'
                }
            });

            // Check if we have data
            if (response.data) {
                console.log("Fetched workflow:", response.data);

                // Handle different response structures
                const workflowData = response.data.data || response.data;

                setSelectedWorkflow(workflowData);
                setOpenEditDialog(true);
                setSuccess(true);
            } else {
                throw new Error('No data received from server');
            }

        } catch (error) {
            console.error("Edit Error:", {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status
            });

            // Handle specific error cases
            if (error.response?.status === 404) {
                setError('Workflow definition not found');
            } else if (error.response?.status === 403) {
                setError('You do not have permission to access this workflow');
            } else {
                setError(error.response?.data?.message || 'Failed to fetch workflow definition');
            }
        } finally {
            setLoading(false);
        }
    };

    // Handle duplicate
    const handleDuplicate = async (workflow) => {
        try {
            const { _id, ...workflowData } = workflow;
            const duplicateData = {
                ...workflowData,
                workflow_name: `${workflow.workflow_name} (Copy)`,
                is_active: false
            };

            const response = await api.post('/workflow/definitions', duplicateData);
            setWorkflows([...workflows, response.data]);
        } catch (error) {
            console.error('Error duplicating workflow:', error);
            setError('Failed to duplicate workflow');
        }
    };

    // Filter workflows
    const filteredWorkflows = workflows.filter(workflow => {
        const matchesSearch = workflow.workflow_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            workflow.document_type?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = filterStatus === 'all' ||
            (filterStatus === 'active' && workflow.is_active) ||
            (filterStatus === 'inactive' && !workflow.is_active);

        const matchesDocumentType = filterDocumentType === 'all' ||
            workflow.document_type === filterDocumentType;

        return matchesSearch && matchesStatus && matchesDocumentType;
    });

    // Calculate stats
    const stats = {
        total: workflows.length,
        active: workflows.filter(w => w.is_active).length,
        inactive: workflows.filter(w => !w.is_active).length,
        totalStates: workflows.reduce((acc, w) => acc + (w.states?.length || 0), 0),
        totalTransitions: workflows.reduce((acc, w) => acc + (w.transitions?.length || 0), 0)
    };

    if (loading) return <LoadingState />;

    return (
        <Container maxWidth="xl" sx={{ py: 4 }}>
            {/* Header */}
            <Paper
                elevation={0}
                sx={{
                    p: 3,
                    mb: 4,
                    bgcolor: 'background.paper',
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider'
                }}
            >
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <Box display="flex" alignItems="center" gap={2}>
                            <Avatar
                                sx={{
                                    width: 60,
                                    height: 60,
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                    color: 'primary.main'
                                }}
                            >
                                <WorkflowIcon sx={{ fontSize: 35 }} />
                            </Avatar>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                    Workflow Definitions
                                </Typography>
                                <Typography color="textSecondary">
                                    Manage and configure document workflows
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                        <Box display="flex" justifyContent="flex-end">
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    navigate('/workflow/new');
                                }}
                                size="large"
                                sx={{ textTransform: 'none', borderRadius: 2, px: 4 }}
                            >
                                Create Workflow
                            </Button>
                        </Box>
                    </Grid>
                </Grid>

                {/* Quick Stats */}
                <Box sx={{ mt: 3, pt: 3, borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}` }}>
                    <Grid container spacing={3}>
                        <Grid item xs={6} sm={3}>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats.total}</Typography>
                                <Typography variant="body2" color="textSecondary">Total Workflows</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 700, color: 'success.main' }}>{stats.active}</Typography>
                                <Typography variant="body2" color="textSecondary">Active</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats.totalStates}</Typography>
                                <Typography variant="body2" color="textSecondary">Total States</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                            <Box>
                                <Typography variant="h4" sx={{ fontWeight: 700 }}>{stats.totalTransitions}</Typography>
                                <Typography variant="body2" color="textSecondary">Total Transitions</Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            </Paper>

            {/* Filters */}
            <Paper
                elevation={0}
                sx={{
                    p: 2,
                    mb: 3,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider'
                }}
            >
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={5}>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="Search workflows..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                                endAdornment: searchTerm && (
                                    <InputAdornment position="end">
                                        <IconButton size="small" onClick={() => setSearchTerm('')}>
                                            <ClearIcon fontSize="small" />
                                        </IconButton>
                                    </InputAdornment>
                                )
                            }}
                            sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                        />
                    </Grid>
                    <Grid item xs={6} md={3}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Status</InputLabel>
                            <Select
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                                label="Status"
                                sx={{ borderRadius: 2 }}
                            >
                                <MenuItem value="all">All Status</MenuItem>
                                <MenuItem value="active">Active Only</MenuItem>
                                <MenuItem value="inactive">Inactive Only</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={6} md={4}>
                        <FormControl fullWidth size="small">
                            <InputLabel>Document Type</InputLabel>
                            <Select
                                value={filterDocumentType}
                                onChange={(e) => setFilterDocumentType(e.target.value)}
                                label="Document Type"
                                sx={{ borderRadius: 2 }}
                            >
                                <MenuItem value="all">All Types</MenuItem>
                                {documentTypes.map(type => (
                                    <MenuItem key={type} value={type}>{type}</MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Grid>
                </Grid>
            </Paper>

            {/* Error Alert */}
            {error && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {/* Workflows Table */}
            {filteredWorkflows.length === 0 ? (
                <EmptyState onAdd={() => navigate('/workflow/new')} />
            ) : (
                <Card
                    elevation={0}
                    sx={{
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 3,
                        overflow: 'hidden'
                    }}
                >
                    <TableContainer>
                        <Table>
                            <TableHead sx={{ bgcolor: 'background.default' }}>
                                <TableRow>
                                    <TableCell sx={{ fontWeight: 700 }}>Workflow Name</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Document Type</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }} align="center">States</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }} align="center">Transitions</TableCell>
                                    <TableCell sx={{ fontWeight: 700 }} align="right">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredWorkflows.map((workflow) => (
                                    <TableRow
                                        key={workflow._id}
                                        hover
                                        sx={{
                                            '&:last-child td': { borderBottom: 0 },
                                            cursor: 'pointer',
                                            transition: 'background-color 0.2s'
                                        }}
                                        onClick={() => navigate(`/workflow/${workflow._id}`)}
                                    >
                                        <TableCell>
                                            <Box>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                                    {workflow.workflow_name}
                                                </Typography>
                                                <Typography variant="caption" color="textSecondary">
                                                    ID: {workflow._id?.slice(-6)}
                                                </Typography>
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                icon={<DatabaseIcon />}
                                                label={workflow.document_type || 'Not specified'}
                                                size="small"
                                                variant="outlined"
                                                sx={{
                                                    borderRadius: 1.5,
                                                    '& .MuiChip-icon': { fontSize: 14 }
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <StatusChip active={workflow.is_active} />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                icon={<FlagIcon />}
                                                label={workflow.states?.length || 0}
                                                size="small"
                                                color="primary"
                                                variant="outlined"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </TableCell>
                                        <TableCell align="center">
                                            <Chip
                                                icon={<TransitionIcon />}
                                                label={workflow.transitions?.length || 0}
                                                size="small"
                                                color="info"
                                                variant="outlined"
                                                sx={{ fontWeight: 600 }}
                                            />
                                        </TableCell>
                                       
                                        <TableCell align="right">
                                            <Box display="flex" justifyContent="flex-end" gap={0.5}>
                                                <Tooltip title="View/Edit" arrow>
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation(); // Prevent row click
                                                            navigate(`/workflow/${workflow._id}`); // Navigate to detail view
                                                        }}
                                                        sx={{ color: 'primary.main' }}
                                                    >
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Duplicate" arrow>
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleDuplicate(workflow);
                                                        }}
                                                        sx={{ color: 'info.main' }}
                                                    >
                                                        <DuplicateIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete" arrow>
                                                    <IconButton
                                                        size="small"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setDeleteDialog({
                                                                open: true,
                                                                id: workflow._id,
                                                                name: workflow.workflow_name
                                                            });
                                                        }}
                                                        sx={{ color: 'error.main' }}
                                                    >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            )}

            {/* Delete Confirmation Dialog */}
            {deleteDialog.open && (
                <Paper
                    sx={{
                        position: 'fixed',
                        bottom: 20,
                        right: 20,
                        p: 2,
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                        boxShadow: theme.shadows[10],
                        border: '1px solid',
                        borderColor: 'error.main',
                        zIndex: 1000,
                        maxWidth: 400
                    }}
                >
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                        Delete Workflow
                    </Typography>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                        Are you sure you want to delete "{deleteDialog.name}"? This action cannot be undone.
                    </Typography>
                    <Box display="flex" justifyContent="flex-end" gap={1}>
                        <Button
                            size="small"
                            onClick={() => setDeleteDialog({ open: false, id: null, name: '' })}
                            sx={{ textTransform: 'none' }}
                        >
                            Cancel
                        </Button>
                        <Button
                            size="small"
                            variant="contained"
                            color="error"
                            onClick={handleDelete}
                            sx={{ textTransform: 'none' }}
                        >
                            Delete
                        </Button>
                    </Box>
                </Paper>
            )}
        </Container>
    );
};

export default WorkflowListView;