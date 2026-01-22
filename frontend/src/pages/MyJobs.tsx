import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Tabs,
  Tab,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Alert,
} from '@mui/material';
import {
  Add,
  Edit,
  MoreVert,
  Visibility,
  Close as CloseIcon,
  Delete,
  Refresh,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import jobService from '../services/job.service';
import { Job } from '../types';
import { showError, showSuccess } from '../utils/toast';
import { formatCurrency, formatDate } from '../utils/formatters';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = (props: TabPanelProps) => {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
};

const MyJobs: React.FC = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [closeDialogOpen, setCloseDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [closeReason, setCloseReason] = useState('');

  useEffect(() => {
    fetchJobs();
  }, [tabValue]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const statusMap = ['active', 'draft', 'closed'];
      const status = statusMap[tabValue];
      const response = await jobService.getMyJobs(status, 1, 50);
      // Backend returns { data: { jobs: [], pagination: {} } }
      setJobs(response.data?.jobs || []);
    } catch (error: any) {
      showError(error.message || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, job: Job) => {
    setAnchorEl(event.currentTarget);
    setSelectedJob(job);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handlePublish = async (job: Job) => {
    try {
      await jobService.publishJob(job._id);
      showSuccess('Job published successfully!');
      fetchJobs();
    } catch (error: any) {
      showError(error.message || 'Failed to publish job');
    }
    handleMenuClose();
  };

  const handleCloseJob = async () => {
    if (!selectedJob) return;
    try {
      await jobService.closeJob(selectedJob._id, closeReason);
      showSuccess('Job closed successfully');
      setCloseDialogOpen(false);
      setCloseReason('');
      fetchJobs();
    } catch (error: any) {
      showError(error.message || 'Failed to close job');
    }
    handleMenuClose();
  };

  const handleDeleteJob = async () => {
    if (!selectedJob) return;
    try {
      await jobService.deleteJob(selectedJob._id);
      showSuccess('Job deleted successfully');
      setDeleteDialogOpen(false);
      fetchJobs();
    } catch (error: any) {
      showError(error.message || 'Failed to delete job');
    }
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'draft': return 'warning';
      case 'closed': return 'error';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            My Job Posts
          </Typography>
          <Typography color="text.secondary">
            Manage your job postings and review applications
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => navigate('/jobs/post')}
          size="large"
        >
          Post New Job
        </Button>
      </Box>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
          <Tab label="Active Jobs" />
          <Tab label="Draft Jobs" />
          <Tab label="Closed Jobs" />
        </Tabs>
      </Box>

      {/* Tab Panels */}
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          <TabPanel value={tabValue} index={0}>
            {jobs.length === 0 ? (
              <Alert severity="info">
                No active jobs. Post a job to start receiving applications!
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {jobs.map((job) => (
                  <Grid size={{ xs: 12, md: 6, lg: 4 }} key={job._id}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Chip 
                            label={job.status} 
                            size="small" 
                            color={getStatusColor(job.status)}
                          />
                          <IconButton size="small" onClick={(e) => handleMenuOpen(e, job)}>
                            <MoreVert />
                          </IconButton>
                        </Box>

                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {job.title}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {job.description.length > 100 
                            ? `${job.description.substring(0, 100)}...` 
                            : job.description}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mb: 2 }}>
                          {job.skills?.slice(0, 2).map((skill, idx) => (
                            <Chip key={idx} label={skill} size="small" variant="outlined" />
                          ))}
                          {job.skills && job.skills.length > 2 && (
                            <Chip label={`+${job.skills.length - 2}`} size="small" variant="outlined" />
                          )}
                        </Box>

                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            📍 {job.location.city}, {job.location.state}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            💰 {formatCurrency(job.budget?.amount || 0)} ({job.budget?.type || 'fixed'})
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            📅 Posted {formatDate(job.createdAt)}
                          </Typography>
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {job.totalApplications || 0} Applications
                          </Typography>
                          <Button 
                            size="small" 
                            onClick={() => navigate(`/jobs/${job._id}`)}
                            endIcon={<Visibility />}
                          >
                            View
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={1}>
            {jobs.length === 0 ? (
              <Alert severity="info">
                No draft jobs. Draft jobs are automatically saved when you create a job.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {jobs.map((job) => (
                  <Grid size={{ xs: 12, md: 6, lg: 4 }} key={job._id}>
                    <Card sx={{ height: '100%' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Chip 
                            label="Draft" 
                            size="small" 
                            color="warning"
                          />
                          <IconButton size="small" onClick={(e) => handleMenuOpen(e, job)}>
                            <MoreVert />
                          </IconButton>
                        </Box>

                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {job.title}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {job.description.length > 100 
                            ? `${job.description.substring(0, 100)}...` 
                            : job.description}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          Created {formatDate(job.createdAt)}
                        </Typography>

                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button 
                            size="small" 
                            variant="contained"
                            onClick={() => handlePublish(job)}
                          >
                            Publish
                          </Button>
                          <Button 
                            size="small" 
                            variant="outlined"
                            startIcon={<Edit />}
                            onClick={() => navigate(`/jobs/edit/${job._id}`)}
                          >
                            Edit
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>

          <TabPanel value={tabValue} index={2}>
            {jobs.length === 0 ? (
              <Alert severity="info">
                No closed jobs.
              </Alert>
            ) : (
              <Grid container spacing={3}>
                {jobs.map((job) => (
                  <Grid size={{ xs: 12, md: 6, lg: 4 }} key={job._id}>
                    <Card sx={{ height: '100%', opacity: 0.8 }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                          <Chip 
                            label="Closed" 
                            size="small" 
                            color="error"
                          />
                          <IconButton size="small" onClick={(e) => handleMenuOpen(e, job)}>
                            <MoreVert />
                          </IconButton>
                        </Box>

                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                          {job.title}
                        </Typography>

                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                          {job.totalApplications || 0} total applications received
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                          Closed {formatDate(job.updatedAt)}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </TabPanel>
        </>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          navigate(`/jobs/${selectedJob?._id}`);
          handleMenuClose();
        }}>
          <Visibility sx={{ mr: 1 }} fontSize="small" />
          View Details
        </MenuItem>
        {selectedJob?.status === 'active' && (
          <MenuItem onClick={() => {
            navigate(`/jobs/${selectedJob?._id}/applications`);
            handleMenuClose();
          }}>
            <Visibility sx={{ mr: 1 }} fontSize="small" />
            View Applications
          </MenuItem>
        )}
        {selectedJob?.status !== 'closed' && (
          <MenuItem onClick={() => {
            navigate(`/jobs/edit/${selectedJob?._id}`);
            handleMenuClose();
          }}>
            <Edit sx={{ mr: 1 }} fontSize="small" />
            Edit
          </MenuItem>
        )}
        {selectedJob?.status === 'draft' && (
          <MenuItem onClick={() => selectedJob && handlePublish(selectedJob)}>
            <Refresh sx={{ mr: 1 }} fontSize="small" />
            Publish
          </MenuItem>
        )}
        {selectedJob?.status === 'active' && (
          <MenuItem onClick={() => {
            setCloseDialogOpen(true);
            handleMenuClose();
          }}>
            <CloseIcon sx={{ mr: 1 }} fontSize="small" />
            Close Job
          </MenuItem>
        )}
        {selectedJob?.status === 'draft' && (
          <MenuItem onClick={() => {
            setDeleteDialogOpen(true);
            handleMenuClose();
          }}>
            <Delete sx={{ mr: 1 }} fontSize="small" color="error" />
            Delete
          </MenuItem>
        )}
      </Menu>

      {/* Close Job Dialog */}
      <Dialog open={closeDialogOpen} onClose={() => setCloseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Close Job Posting</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Are you sure you want to close this job? Candidates will no longer be able to apply.
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Reason for closing (optional)"
            placeholder="e.g., Position filled, Requirements changed"
            value={closeReason}
            onChange={(e) => setCloseReason(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCloseDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCloseJob} variant="contained" color="error">
            Close Job
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Job Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Job</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete this job? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteJob} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default MyJobs;
