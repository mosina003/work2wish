import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Avatar,
  Grid,
  Chip,
  Button,
  Card,
  CardContent,
  Divider,
  Rating,
  LinearProgress,
  Alert,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Edit as EditIcon,
  Business as BusinessIcon,
  LocationOn as LocationIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Language as LanguageIcon,
  Verified as VerifiedIcon,
  Work as WorkIcon,
  People as PeopleIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import profileService from '../services/profile.service';
import jobService from '../services/job.service';
import { toast } from 'react-toastify';
import tokenService from '../utils/tokenService';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`employer-tabpanel-${index}`}
      aria-labelledby={`employer-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

const EmployerProfile: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOwner, setIsOwner] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [dashboardStats, setDashboardStats] = useState<any>(null);

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const currentUser = tokenService.getUser();
      
      let response;
      if (id) {
        // Viewing another user's profile
        response = await profileService.getEmployerById(id);
        setIsOwner(currentUser?._id === id);
      } else {
        // Viewing own profile
        response = await profileService.getEmployerProfile();
        setIsOwner(true);
      }

      if (response.success && response.data) {
        setProfile(response.data);
        
        // Fetch dashboard stats if owner
        if (!id || currentUser?._id === id) {
          try {
            const statsResponse = await profileService.getEmployerDashboard();
            if (statsResponse.success && statsResponse.data) {
              setDashboardStats(statsResponse.data);
            }
          } catch (error) {
            console.error('Failed to fetch dashboard stats');
          }
        }
        
        // Fetch employer's jobs
        fetchEmployerJobs();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployerJobs = async () => {
    try {
      const response = await jobService.getMyJobs('active');
      if (response.success && response.data) {
        setJobs(Array.isArray(response.data) ? response.data : []);
      }
    } catch (error) {
      console.error('Failed to fetch jobs');
    }
  };

  if (loading) {
    return (
      <Container sx={{ py: 4 }}>
        <LinearProgress />
        <Typography sx={{ mt: 2, textAlign: 'center' }}>Loading profile...</Typography>
      </Container>
    );
  }

  if (!profile) {
    return (
      <Container sx={{ py: 4 }}>
        <Alert severity="error">Profile not found</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid size="auto">
            <Avatar
              src={profile.profile?.logo}
              sx={{ width: 120, height: 120 }}
            >
              <BusinessIcon sx={{ fontSize: 60 }} />
            </Avatar>
          </Grid>
          <Grid size="grow">
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <Typography variant="h4">{profile.companyName}</Typography>
              {profile.profile?.isVerified && (
                <Chip
                  icon={<VerifiedIcon />}
                  label="Verified"
                  color="success"
                  size="small"
                />
              )}
              {isOwner && (
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => navigate('/profile/edit')}
                >
                  Edit Profile
                </Button>
              )}
            </Box>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
              {profile.profile?.description || 'No description available'}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              {profile.email && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <EmailIcon fontSize="small" color="action" />
                  <Typography variant="body2">{profile.email}</Typography>
                </Box>
              )}
              {profile.phone && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <PhoneIcon fontSize="small" color="action" />
                  <Typography variant="body2">{profile.phone}</Typography>
                </Box>
              )}
              {profile.profile?.location?.city && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <LocationIcon fontSize="small" color="action" />
                  <Typography variant="body2">
                    {profile.profile.location.city}, {profile.profile.location.state}
                  </Typography>
                </Box>
              )}
              {profile.profile?.website && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <LanguageIcon fontSize="small" color="action" />
                  <Typography
                    variant="body2"
                    component="a"
                    href={profile.profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'primary.main', textDecoration: 'none' }}
                  >
                    {profile.profile.website}
                  </Typography>
                </Box>
              )}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
              <Rating value={profile.ratings?.average || 0} readOnly precision={0.5} />
              <Typography variant="body2" color="text.secondary">
                ({profile.ratings?.count || 0} reviews)
              </Typography>
              {profile.profile?.industry && (
                <Chip label={profile.profile.industry} size="small" />
              )}
              {profile.profile?.companySize && (
                <Chip
                  icon={<PeopleIcon />}
                  label={`${profile.profile.companySize} employees`}
                  size="small"
                />
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      {/* Stats Section (Owner Only) */}
      {isOwner && dashboardStats && (
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Active Jobs
                </Typography>
                <Typography variant="h4">{dashboardStats.activeJobs || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Total Applicants
                </Typography>
                <Typography variant="h4">{dashboardStats.totalApplicants || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Active Contracts
                </Typography>
                <Typography variant="h4">{dashboardStats.activeContracts || 0}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  Company Rating
                </Typography>
                <Typography variant="h4">
                  {profile.ratings?.average?.toFixed(1) || '0.0'}
                  <Typography component="span" variant="h6" color="text.secondary">
                    /5.0
                  </Typography>
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Tabs Section */}
      <Paper sx={{ mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab label="About" />
          <Tab label="Active Jobs" />
          <Tab label="Documents" />
        </Tabs>

        {/* About Tab */}
        <TabPanel value={tabValue} index={0}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" gutterBottom>
                Company Information
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {profile.profile?.industry && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Industry
                    </Typography>
                    <Typography variant="body1">{profile.profile.industry}</Typography>
                  </Box>
                )}
                {profile.profile?.companySize && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Company Size
                    </Typography>
                    <Typography variant="body1">{profile.profile.companySize} employees</Typography>
                  </Box>
                )}
                {profile.createdAt && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Member Since
                    </Typography>
                    <Typography variant="body1">
                      {new Date(profile.createdAt).toLocaleDateString('en-IN', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <Typography variant="h6" gutterBottom>
                Contact Information
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {profile.profile?.location?.address && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Address
                    </Typography>
                    <Typography variant="body1">
                      {profile.profile.location.address}
                      {profile.profile.location.city && `, ${profile.profile.location.city}`}
                      {profile.profile.location.state && `, ${profile.profile.location.state}`}
                      {profile.profile.location.pincode && ` - ${profile.profile.location.pincode}`}
                    </Typography>
                  </Box>
                )}
                {profile.email && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Email
                    </Typography>
                    <Typography variant="body1">{profile.email}</Typography>
                  </Box>
                )}
                {profile.phone && (
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary">
                      Phone
                    </Typography>
                    <Typography variant="body1">{profile.phone}</Typography>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </TabPanel>

        {/* Active Jobs Tab */}
        <TabPanel value={tabValue} index={1}>
          {jobs.length > 0 ? (
            <Grid container spacing={2}>
              {jobs.map((job: any) => (
                <Grid size={{ xs: 12 }} key={job._id}>
                  <Card variant="outlined">
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="h6">{job.title}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                            {job.description?.substring(0, 150)}...
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1 }}>
                            <Chip label={job.jobType} size="small" />
                            <Chip label={job.experienceLevel} size="small" color="primary" />
                            {job.salary?.min && (
                              <Chip
                                label={`₹${job.salary.min} - ₹${job.salary.max}`}
                                size="small"
                                color="success"
                              />
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            Posted {new Date(job.createdAt).toLocaleDateString()} • {job.applicationsCount || 0} applications
                          </Typography>
                        </Box>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => navigate(`/jobs/${job._id}`)}
                        >
                          View Details
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Alert severity="info">No active jobs posted yet</Alert>
          )}
        </TabPanel>

        {/* Documents Tab */}
        <TabPanel value={tabValue} index={2}>
          {isOwner ? (
            <Box>
              <Typography variant="h6" gutterBottom>
                Company Documents
              </Typography>
              <Grid container spacing={2}>
                {profile.profile?.documents && profile.profile.documents.length > 0 ? (
                  profile.profile.documents.map((doc: any) => (
                    <Grid size={{ xs: 12, sm: 6 }} key={doc._id}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {doc.type.toUpperCase()} Document
                          </Typography>
                          {doc.documentNumber && (
                            <Typography variant="body2" color="text.secondary">
                              Number: {doc.documentNumber}
                            </Typography>
                          )}
                          <Chip
                            label={doc.verified ? 'Verified' : 'Pending Verification'}
                            color={doc.verified ? 'success' : 'warning'}
                            size="small"
                            sx={{ mt: 1 }}
                          />
                        </CardContent>
                      </Card>
                    </Grid>
                  ))
                ) : (
                  <Grid size={{ xs: 12 }}>
                    <Alert severity="info">No documents uploaded yet</Alert>
                  </Grid>
                )}
              </Grid>
            </Box>
          ) : (
            <Alert severity="info">Documents are visible only to the company owner</Alert>
          )}
        </TabPanel>
      </Paper>

      {/* Contact Actions */}
      {!isOwner && (
        <Paper sx={{ p: 2 }}>
          <Button
            variant="contained"
            fullWidth
            onClick={() => navigate(`/jobs?employer=${profile._id}`)}
          >
            View All Jobs
          </Button>
        </Paper>
      )}
    </Container>
  );
};

export default EmployerProfile;
