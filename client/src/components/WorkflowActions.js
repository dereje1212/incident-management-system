
import React, { useState, useEffect } from 'react';
import {
    Button,
    Menu,
    MenuItem,
    Chip,
    Box,
    Typography,
    Tooltip,
    CircularProgress,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    IconButton,
    Alert
} from '@mui/material';
import {
    PlayArrow as PlayArrowIcon,
    Refresh as RefreshIcon,
    Lock as LockIcon,
    ArrowDropDown as ArrowDropDownIcon
} from '@mui/icons-material';
import api from '../services/api';

const WorkflowActions = ({ documentId, documentType, onActionPerformed, size = "small", navigate }) => {
    const [actions, setActions] = useState([]);
    const [workflowStatus, setWorkflowStatus] = useState(null);
    const [loading, setLoading] = useState(false);
    const [anchorEl, setAnchorEl] = useState(null);
    const [selectedAction, setSelectedAction] = useState(null);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [error, setError] = useState(null);

    const fetchWorkflowData = async () => {
        if (!documentId || !documentType) return;

        try {
            setLoading(true);
            setError(null);

            // Get available actions
            const actionsResponse = await api.get(
                `/workflow/documents/${documentType}/${documentId}/actions`
            );
            setActions(actionsResponse.data.availableActions || []);

            // Get workflow status
            try {
                const statusResponse = await api.get(
                    `/workflow/documents/${documentType}/${documentId}/status`
                );
                setWorkflowStatus(statusResponse.data);
            } catch (error) {
                // If no workflow exists, that's fine - it will show as null
                setWorkflowStatus(null);
            }

        } catch (error) {
            console.error('Error fetching workflow data:', error);
            setError('Failed to load workflow data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchWorkflowData();
    }, [documentId, documentType]);

    const handleActionClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleActionSelect = (action) => {
        setAnchorEl(null);
        setSelectedAction(action);
        setDialogOpen(true);
    };

    const performAction = async () => {
        try {
            setLoading(true);
            setError(null);

            await api.post(
                `/workflow/documents/${documentType}/${documentId}/actions/${selectedAction.action}`
            );

            setDialogOpen(false);

            // Refresh data
            await fetchWorkflowData();
            if (onActionPerformed) onActionPerformed();

            // Navigate if navigate prop is provided
            if (navigate) {
                setTimeout(() => {
                    window.location.href = navigate; // Use window.location for navigation
                }, 200);
            }

        } catch (error) {
            console.error('Error performing action:', error);
            setError(error.response?.data?.message || 'Failed to perform action');
        } finally {
            setLoading(false);
        }
    };


    const getStateColor = (state) => {
        const colors = {
            'Draft': 'default',
            'Submit': 'info',
            'Review': 'warning',
            'Reviewed': 'success',
            'Approved': 'success',
            'Rejected': 'error',
            'Closed': 'primary'
        };
        return colors[state] || 'primary';
    };

    if (loading && !workflowStatus) {
        return <CircularProgress size={24} />;
    }

    // If no workflow exists, show nothing (workflow will be initialized on incident creation)
    if (!workflowStatus) {
        return null;
    }

    return (
        <Box display="flex" alignItems="center" gap={0.5}>
          

            {/* Actions Dropdown Button */}
            <Button
                variant="contained"
                color="primary"
                size={size}
                endIcon={<ArrowDropDownIcon />}
                onClick={handleActionClick}
                disabled={loading || actions.length === 0}
                sx={{
                    minWidth: 'auto',
                    textTransform: 'none',
                    borderRadius: 1
                }}
            >
                Actions
            </Button>

            {/* Refresh Button */}
            <Tooltip title="Refresh">
                <IconButton size={size} onClick={fetchWorkflowData}>
                    <RefreshIcon fontSize="small" />
                </IconButton>
            </Tooltip>

            {/* Actions Menu */}
            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
            >
                {actions.map((action, index) => (
                    <MenuItem
                        key={index}
                        onClick={() => handleActionSelect(action)}
                    >
                        <Box>
                            <Typography variant="body2" fontWeight="bold">
                                {action.action}
                            </Typography>
                            <Typography variant="caption" color="textSecondary">
                                Move to {action.next_state}
                            </Typography>
                        </Box>
                    </MenuItem>
                ))}
            </Menu>

            {/* Action Comment Dialog */}
            <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
                <DialogTitle>{selectedAction?.action}</DialogTitle>

                <DialogActions>
                    <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
                    <Button onClick={performAction} variant="contained" color="primary">
                        Confirm
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Error Display */}
            {error && (
                <Tooltip title={error}>
                    <LockIcon color="error" fontSize="small" />
                </Tooltip>
            )}
        </Box>
    );
};

export default WorkflowActions;