import React from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  Chip,
  LinearProgress,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  IconButton,
} from '@mui/material';
import {
  Work,
  Assignment,
  AttachMoney,
  Star,
  TrendingUp,
  Notifications,
  Settings,
  Edit,
  Visibility,
  Add,
  Business,
  People,
  Assessment,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import tokenService from '../utils/tokenService';

const Dashboard: React.FC = () => {
  const user = tokenService.getUser();
  const navigate = useNavigate();
  const isEmployee = user?.userType === 'employee';
  const isEmployer = user?.userType === 'employer';

  // Employee Dashboard
  if (isEmployee) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
              {user?.profile.firstName[0]}
            </Avatar>
            <Box>
              <Typography variant="h4" gutterBottom>
                Welcome back, {user?.profile.firstName}!
              </Typography>
              <Typography color="text.secondary">
                Here's what's happening with your work today
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton color="primary">
              <Notifications />
            </IconButton>
            <Button variant="outlined" startIcon={<Edit />} onClick={() => navigate('/profile')}>
              Edit Profile
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Active Jobs
                    </Typography>
                    <Typography variant="h4">3</Typography>
                    <Typography variant="body2" color="success.main">
                      +2 this week
                    </Typography>
                  </Box>
                  <Work sx={{ fontSize: 48, color: 'primary.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Applications
                    </Typography>
                    <Typography variant="h4">12</Typography>
                    <Typography variant="body2" color="info.main">
                      5 pending review
                    </Typography>
                  </Box>
                  <Assignment sx={{ fontSize: 48, color: 'info.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Total Earnings
                    </Typography>
                    <Typography variant="h4">₹45,000</Typography>
                    <Typography variant="body2" color="success.main">
                      +₹12,000 this month
                    </Typography>
                  </Box>
                  <AttachMoney sx={{ fontSize: 48, color: 'success.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Rating
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h4">4.8</Typography>
                      <Star sx={{ color: 'warning.main' }} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Based on 24 reviews
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 48, color: 'warning.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Profile Completion */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Complete Your Profile
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Profile Completion</Typography>
                    <Typography variant="body2">65%</Typography>
                  </Box>
                  <LinearProgress variant="determinate" value={65} sx={{ height: 8, borderRadius: 1 }} />
                  <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                    <Chip label="Add Skills" size="small" onClick={() => navigate('/profile')} />
                    <Chip label="Upload Portfolio" size="small" onClick={() => navigate('/profile')} />
                    <Chip label="Add Experience" size="small" onClick={() => navigate('/profile')} />
                  </Box>
                </Box>
              </CardContent>
            </Card>

            {/* Recent Applications */}
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Recent Applications</Typography>
                  <Button size="small">View All</Button>
                </Box>
                <List>
                  {[
                    { title: 'Electrician for Residential Project', company: 'ABC Construction', status: 'Pending', date: 'Jan 20, 2026' },
                    { title: 'Senior Plumber Needed', company: 'BuildTech Ltd', status: 'Shortlisted', date: 'Jan 18, 2026' },
                    { title: 'Carpenter - Commercial Building', company: 'MegaBuilders', status: 'Interview', date: 'Jan 15, 2026' },
                  ].map((app, index) => (
                    <React.Fragment key={index}>
                      <ListItem
                        secondaryAction={
                          <IconButton edge="end">
                            <Visibility />
                          </IconButton>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar>
                            <Assignment />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={app.title}
                          secondary={
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                              <Typography variant="caption">{app.company}</Typography>
                              <Chip
                                label={app.status}
                                size="small"
                                color={app.status === 'Shortlisted' ? 'success' : app.status === 'Interview' ? 'info' : 'default'}
                                sx={{ height: 20 }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                {app.date}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < 2 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Sidebar */}
          <Grid size={{ xs: 12, md: 4 }}>
            {/* Recommended Jobs */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recommended Jobs
                </Typography>
                <List dense>
                  {[
                    { title: 'Electrician - Hospital Project', location: 'Noida', budget: '₹25,000' },
                    { title: 'Plumbing Specialist', location: 'Delhi', budget: '₹20,000' },
                    { title: 'AC Technician', location: 'Gurgaon', budget: '₹18,000' },
                  ].map((job, index) => (
                    <React.Fragment key={index}>
                      <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                        <ListItemText
                          primary={job.title}
                          secondary={
                            <>
                              <Typography variant="caption" display="block">
                                📍 {job.location}
                              </Typography>
                              <Typography variant="caption" color="success.main">
                                {job.budget}
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                      {index < 2 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
                <Button fullWidth variant="outlined" sx={{ mt: 2 }} onClick={() => navigate('/jobs')}>
                  Browse All Jobs
                </Button>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Button variant="contained" fullWidth startIcon={<Work />} onClick={() => navigate('/jobs')}>
                    Find Jobs
                  </Button>
                  <Button variant="outlined" fullWidth startIcon={<Edit />}>
                    Update Profile
                  </Button>
                  <Button variant="outlined" fullWidth startIcon={<Assessment />}>
                    View Analytics
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    );
  }

  // Employer Dashboard
  if (isEmployer) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        {/* Header */}
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ width: 64, height: 64, bgcolor: 'secondary.main' }}>
              {user?.profile.firstName[0]}
            </Avatar>
            <Box>
              <Typography variant="h4" gutterBottom>
                Welcome back, {user?.profile.firstName}!
              </Typography>
              <Typography color="text.secondary">
                Manage your jobs and find the best talent
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton color="primary">
              <Notifications />
            </IconButton>
            <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/jobs/post')}>
              Post New Job
            </Button>
          </Box>
        </Box>

        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Active Jobs
                    </Typography>
                    <Typography variant="h4">8</Typography>
                    <Typography variant="body2" color="info.main">
                      3 new this week
                    </Typography>
                  </Box>
                  <Business sx={{ fontSize: 48, color: 'primary.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Total Applicants
                    </Typography>
                    <Typography variant="h4">45</Typography>
                    <Typography variant="body2" color="success.main">
                      15 new today
                    </Typography>
                  </Box>
                  <People sx={{ fontSize: 48, color: 'info.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Active Contracts
                    </Typography>
                    <Typography variant="h4">12</Typography>
                    <Typography variant="body2" color="info.main">
                      2 pending approval
                    </Typography>
                  </Box>
                  <Assignment sx={{ fontSize: 48, color: 'success.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom>
                      Company Rating
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="h4">4.6</Typography>
                      <Star sx={{ color: 'warning.main' }} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      Based on 38 reviews
                    </Typography>
                  </Box>
                  <TrendingUp sx={{ fontSize: 48, color: 'warning.main', opacity: 0.3 }} />
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Main Content */}
        <Grid container spacing={3}>
          {/* Posted Jobs */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Active Job Posts</Typography>
                  <Button size="small" onClick={() => navigate('/my-jobs')}>View All</Button>
                </Box>
                <List>
                  {[
                    { title: 'Senior Electrician Needed', applicants: 18, status: 'Open', posted: '2 days ago' },
                    { title: 'Plumber for Commercial Project', applicants: 12, status: 'Open', posted: '5 days ago' },
                    { title: 'Carpenter - Residential Work', applicants: 8, status: 'Interviewing', posted: '1 week ago' },
                  ].map((job, index) => (
                    <React.Fragment key={index}>
                      <ListItem
                        secondaryAction={
                          <Box sx={{ display: 'flex', gap: 1 }}>
                            <IconButton edge="end">
                              <Edit />
                            </IconButton>
                            <IconButton edge="end">
                              <Visibility />
                            </IconButton>
                          </Box>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar>
                            <Business />
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={job.title}
                          secondary={
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                              <Typography variant="caption">{job.applicants} applicants</Typography>
                              <Chip
                                label={job.status}
                                size="small"
                                color={job.status === 'Open' ? 'success' : 'info'}
                                sx={{ height: 20 }}
                              />
                              <Typography variant="caption" color="text.secondary">
                                Posted {job.posted}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < 2 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>

            {/* Recent Applicants */}
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                  <Typography variant="h6">Recent Applicants</Typography>
                  <Button size="small">View All</Button>
                </Box>
                <List>
                  {[
                    { name: 'Rajesh Kumar', job: 'Senior Electrician', rating: 4.8, status: 'New' },
                    { name: 'Amit Sharma', job: 'Plumber', rating: 4.5, status: 'Reviewed' },
                    { name: 'Suresh Patel', job: 'Carpenter', rating: 4.9, status: 'Shortlisted' },
                  ].map((applicant, index) => (
                    <React.Fragment key={index}>
                      <ListItem
                        secondaryAction={
                          <Button variant="outlined" size="small">
                            View Profile
                          </Button>
                        }
                      >
                        <ListItemAvatar>
                          <Avatar>{applicant.name[0]}</Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={applicant.name}
                          secondary={
                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', mt: 0.5 }}>
                              <Typography variant="caption">{applicant.job}</Typography>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                <Star sx={{ fontSize: 14, color: 'warning.main' }} />
                                <Typography variant="caption">{applicant.rating}</Typography>
                              </Box>
                              <Chip
                                label={applicant.status}
                                size="small"
                                color={applicant.status === 'New' ? 'info' : applicant.status === 'Shortlisted' ? 'success' : 'default'}
                                sx={{ height: 20 }}
                              />
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < 2 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              </CardContent>
            </Card>
          </Grid>

          {/* Sidebar */}
          <Grid size={{ xs: 12, md: 4 }}>
            {/* Pending Actions */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Pending Actions
                </Typography>
                <List dense>
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary="Review 5 new applications"
                      secondary="For Electrician position"
                    />
                  </ListItem>
                  <Divider />
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary="Schedule 3 interviews"
                      secondary="Plumber candidates"
                    />
                  </ListItem>
                  <Divider />
                  <ListItem sx={{ px: 0 }}>
                    <ListItemText
                      primary="Approve 2 timesheets"
                      secondary="Active contracts"
                    />
                  </ListItem>
                </List>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Button variant="contained" fullWidth startIcon={<Add />} onClick={() => navigate('/jobs/post')}>
                    Post New Job
                  </Button>
                  <Button variant="outlined" fullWidth startIcon={<People />}>
                    Find Talent
                  </Button>
                  <Button variant="outlined" fullWidth startIcon={<Assessment />}>
                    View Reports
                  </Button>
                  <Button variant="outlined" fullWidth startIcon={<Settings />}>
                    Settings
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    );
  }

  // Default for other user types
  return (
    <Container maxWidth="lg">
      <Box sx={{ mt: 4 }}>
        <Typography variant="h4" gutterBottom>
          Welcome, {user?.profile.firstName}!
        </Typography>
        <Typography color="text.secondary">
          Dashboard features coming soon
        </Typography>
      </Box>
    </Container>
  );
};

export default Dashboard;
