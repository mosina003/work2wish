import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Divider,
  Avatar,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
  Paper,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  LocationOn,
  AttachMoney,
  Work,
  Business,
  CalendarToday,
  Schedule,
  TrendingUp,
  ArrowBack,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import jobService from '../services/job.service';
import { Job } from '../types';
import { showError, showSuccess } from '../utils/toast';
import { formatCurrency, formatDate } from '../utils/formatters';
import tokenService from '../utils/tokenService';

const JobDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [applyDialogOpen, setApplyDialogOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [proposedRate, setProposedRate] = useState('');

  const user = tokenService.getUser();
  const isEmployee = user?.userType === 'employee';
  const isEmployer = user?.userType === 'employer';
  const isOwner = isEmployer && job?.employer._id === user?._id;

  useEffect(() => {
    if (id) {
      fetchJobDetails();
    }
  }, [id]);

  const fetchJobDetails = async () => {
    if (!id) return;
    setLoading(true);
    try {
      const response = await jobService.getJobById(id);
      setJob(response.data!);
    } catch (error: any) {
      showError(error.message || 'Failed to fetch job details');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!id || !coverLetter.trim()) {
      showError('Please write a cover letter');
      return;
    }

    setApplying(true);
    try {
      await jobService.applyToJob({
        jobId: id,
        coverLetter: coverLetter.trim(),
        proposedRate: proposedRate ? parseFloat(proposedRate) : undefined,
      });
      showSuccess('Application submitted successfully!');
      setApplyDialogOpen(false);
      setCoverLetter('');
      setProposedRate('');
    } catch (error: any) {
      showError(error.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  const getExperienceLevelColor = (level: string) => {
    switch (level) {
      case 'entry': return 'success';
      case 'intermediate': return 'warning';
      case 'expert': return 'error';
      default: return 'default';
    }
  };

  const getJobTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'onsite': 'On-Site',
      'remote': 'Remote',
      'hybrid': 'Hybrid'
    };
    return labels[type] || type.charAt(0).toUpperCase() + type.slice(1);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!job) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">Job not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Back Button */}
      <Button 
        startIcon={<ArrowBack />} 
        onClick={() => navigate('/jobs')}
        sx={{ mb: 3 }}
      >
        Back to Jobs
      </Button>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              {/* Header */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip 
                    label={getJobTypeLabel(job.jobType)} 
                    color="primary" 
                    variant="outlined"
                  />
                  <Chip 
                    label={job.experienceLevel} 
                    color={getExperienceLevelColor(job.experienceLevel)}
                  />
                  <Chip 
                    label={job.status} 
                    color={job.status === 'active' ? 'success' : 'default'}
                  />
                </Box>

                <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
                  {job.title}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <Business fontSize="small" color="action" />
                    <Typography variant="body1" color="text.secondary">
                      {job.employer.companyName || `${job.employer.profile.firstName} ${job.employer.profile.lastName}`}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <LocationOn fontSize="small" color="action" />
                    <Typography variant="body1" color="text.secondary">
                      {job.location.city}, {job.location.state}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <CalendarToday fontSize="small" color="action" />
                    <Typography variant="body1" color="text.secondary">
                      Posted {formatDate(job.createdAt)}
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Budget */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AttachMoney /> Budget
                </Typography>
                <Typography variant="h5" color="primary" sx={{ fontWeight: 600 }}>
                  {formatCurrency(job.budget?.amount || 0)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {job.budget?.type === 'fixed' ? 'Fixed Price' : 'Per Hour'}
                  {job.budget?.isNegotiable && ' (Negotiable)'}
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Description */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Job Description
                </Typography>
                <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
                  {job.description}
                </Typography>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Skills Required */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Required Skills
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {job.skills?.map((skill, idx) => (
                    <Chip key={idx} label={skill} color="primary" variant="outlined" />
                  ))}
                </Box>
              </Box>

              <Divider sx={{ my: 3 }} />

              {/* Location Details */}
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" gutterBottom>
                  Location Details
                </Typography>
                <Typography variant="body1">
                  {job.location.address}<br />
                  {job.location.city}, {job.location.state} {job.location.zipCode}<br />
                  {job.location.country}
                </Typography>
              </Box>

              {/* Application Deadline */}
              {job.expiresAt && (
                <>
                  <Divider sx={{ my: 3 }} />
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Schedule /> Application Deadline
                    </Typography>
                    <Typography variant="body1" color="error">
                      {formatDate(job.expiresAt)}
                    </Typography>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Apply Button for Employees */}
          {isEmployee && job.status === 'active' && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={() => setApplyDialogOpen(true)}
                  sx={{ mb: 2 }}
                >
                  Apply Now
                </Button>
                <Typography variant="body2" color="text.secondary" align="center">
                  {job.totalApplications || 0} applications received
                </Typography>
              </CardContent>
            </Card>
          )}

          {/* Edit/Manage for Owner */}
          {isOwner && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => navigate(`/jobs/edit/${job._id}`)}
                  sx={{ mb: 1 }}
                >
                  Edit Job
                </Button>
                <Button
                  fullWidth
                  variant="outlined"
                  onClick={() => navigate(`/jobs/${job._id}/applications`)}
                >
                  View Applications ({job.totalApplications || 0})
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Job Details Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Job Details
              </Typography>
              <List dense>
                <ListItem>
                  <ListItemText
                    primary="Job Type"
                    secondary={getJobTypeLabel(job.jobType)}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText
                    primary="Duration"
                    secondary={`${job.duration?.value || 0} ${job.duration?.unit || 'days'}`}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText
                    primary="Urgency"
                    secondary={job.urgency?.replace('_', ' ').split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Flexible'}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText
                    primary="Experience Level"
                    secondary={job.experienceLevel.charAt(0).toUpperCase() + job.experienceLevel.slice(1)}
                  />
                </ListItem>
                <Divider />
                <ListItem>
                  <ListItemText
                    primary="Category"
                    secondary={job.category}
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>

          {/* Company Info */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                About the Company
              </Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ width: 56, height: 56, bgcolor: 'primary.main' }}>
                  {job.employer.profile.firstName[0]}
                </Avatar>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                    {job.employer.companyName || `${job.employer.profile.firstName} ${job.employer.profile.lastName}`}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Employer
                  </Typography>
                </Box>
              </Box>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => navigate(`/employer/${job.employer._id}`)}
              >
                View Profile
              </Button>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Apply Dialog */}
      <Dialog 
        open={applyDialogOpen} 
        onClose={() => !applying && setApplyDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Apply for {job.title}</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              multiline
              rows={6}
              label="Cover Letter *"
              placeholder="Tell the employer why you're a great fit for this position..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              sx={{ mb: 2 }}
            />
            <TextField
              fullWidth
              type="number"
              label="Proposed Rate (Optional)"
              placeholder="Your rate"
              value={proposedRate}
              onChange={(e) => setProposedRate(e.target.value)}
              InputProps={{
                startAdornment: <Typography sx={{ mr: 1 }}>₹</Typography>,
                endAdornment: <Typography sx={{ ml: 1 }}>/ {job.budget?.type === 'hourly' ? 'hour' : 'project'}</Typography>,
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApplyDialogOpen(false)} disabled={applying}>
            Cancel
          </Button>
          <Button 
            onClick={handleApply} 
            variant="contained" 
            disabled={applying || !coverLetter.trim()}
          >
            {applying ? 'Submitting...' : 'Submit Application'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default JobDetail;
