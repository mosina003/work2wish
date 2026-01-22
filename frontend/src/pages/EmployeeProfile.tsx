import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  Avatar,
  Button,
  Grid,
  Chip,
  Card,
  CardContent,
  Divider,
  Rating,
  CircularProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  Edit as EditIcon,
  LocationOn as LocationIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Work as WorkIcon,
  Language as LanguageIcon,
  School as SchoolIcon,
  Star as StarIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import profileService from '../services/profile.service';
import { toast } from 'react-toastify';
import tokenService from '../utils/tokenService';

interface Skill {
  _id: string;
  name: string;
  category: string;
  experienceYears: number;
  proficiencyLevel: 'beginner' | 'intermediate' | 'expert' | 'master';
  certifications?: string[];
}

interface PortfolioItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  images: string[];
  completedDate: string;
  client?: string;
  location?: string;
}

const EmployeeProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);
  const [skillDialog, setSkillDialog] = useState(false);
  const [portfolioDialog, setPortfolioDialog] = useState(false);
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'Construction',
    experienceYears: 0,
    proficiencyLevel: 'beginner' as 'beginner' | 'intermediate' | 'expert' | 'master',
  });

  useEffect(() => {
    fetchProfile();
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      let response;
      
      if (!id || id === 'me') {
        response = await profileService.getEmployeeProfile();
        setIsOwnProfile(true);
      } else {
        response = await profileService.getEmployeeById(id);
        const currentUser = tokenService.getUser();
        setIsOwnProfile(currentUser?._id === id);
      }

      if (response.success) {
        setProfile(response.data);
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async () => {
    try {
      const response = await profileService.addSkill(skillForm);
      if (response.success) {
        toast.success('Skill added successfully');
        setSkillDialog(false);
        setSkillForm({
          name: '',
          category: 'Construction',
          experienceYears: 0,
          proficiencyLevel: 'beginner',
        });
        fetchProfile();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add skill');
    }
  };

  const handleDeleteSkill = async (skillId: string) => {
    if (!window.confirm('Are you sure you want to delete this skill?')) return;
    
    try {
      const response = await profileService.deleteSkill(skillId);
      if (response.success) {
        toast.success('Skill deleted successfully');
        fetchProfile();
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to delete skill');
    }
  };

  const getProficiencyColor = (level: string) => {
    switch (level) {
      case 'master':
      case 'expert':
        return 'success';
      case 'intermediate':
        return 'info';
      default:
        return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (!profile) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Typography>Profile not found</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header Section */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={3} alignItems="center">
          <Grid>
            <Avatar
              sx={{ width: 120, height: 120, bgcolor: 'primary.main', fontSize: '3rem' }}
              src={profile.userId?.profilePhoto}
            >
              {profile.userId?.name?.charAt(0)}
            </Avatar>
          </Grid>
          <Grid size="grow">
            <Box display="flex" justifyContent="space-between" alignItems="start">
              <Box>
                <Typography variant="h4" gutterBottom>
                  {profile.userId?.name}
                </Typography>
                <Box display="flex" alignItems="center" gap={1} mb={1}>
                  <Rating value={profile.rating || 0} precision={0.5} readOnly />
                  <Typography variant="body2" color="text.secondary">
                    ({profile.totalReviews || 0} reviews)
                  </Typography>
                </Box>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  {profile.bio || 'No bio available'}
                </Typography>
                <Box display="flex" flexDirection="column" gap={1} mt={2}>
                  {profile.userId?.email && (
                    <Box display="flex" alignItems="center" gap={1}>
                      <EmailIcon fontSize="small" color="action" />
                      <Typography variant="body2">{profile.userId.email}</Typography>
                    </Box>
                  )}
                  {profile.userId?.phone && (
                    <Box display="flex" alignItems="center" gap={1}>
                      <PhoneIcon fontSize="small" color="action" />
                      <Typography variant="body2">{profile.userId.phone}</Typography>
                    </Box>
                  )}
                  {profile.location?.city && (
                    <Box display="flex" alignItems="center" gap={1}>
                      <LocationIcon fontSize="small" color="action" />
                      <Typography variant="body2">
                        {profile.location.city}, {profile.location.state}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
              {isOwnProfile && (
                <Button
                  variant="outlined"
                  startIcon={<EditIcon />}
                  onClick={() => navigate('/profile/edit')}
                >
                  Edit Profile
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>

      <Grid container spacing={3}>
        {/* Left Column */}
        <Grid size={{ xs: 12, md: 8 }}>
          {/* Skills Section */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Skills & Expertise</Typography>
                {isOwnProfile && (
                  <IconButton color="primary" onClick={() => setSkillDialog(true)}>
                    <AddIcon />
                  </IconButton>
                )}
              </Box>
              <Grid container spacing={2}>
                {profile.skills?.map((skill: Skill) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={skill._id}>
                    <Box
                      sx={{
                        p: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        borderRadius: 1,
                        position: 'relative',
                      }}
                    >
                      {isOwnProfile && (
                        <IconButton
                          size="small"
                          sx={{ position: 'absolute', top: 4, right: 4 }}
                          onClick={() => handleDeleteSkill(skill._id)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      )}
                      <Typography variant="subtitle1" fontWeight="bold">
                        {skill.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {skill.category}
                      </Typography>
                      <Box display="flex" gap={1} mt={1} flexWrap="wrap">
                        <Chip
                          label={skill.proficiencyLevel}
                          size="small"
                          color={getProficiencyColor(skill.proficiencyLevel)}
                        />
                        <Chip
                          label={`${skill.experienceYears} years`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                      {skill.certifications && skill.certifications.length > 0 && (
                        <Box mt={1}>
                          <Typography variant="caption" color="text.secondary">
                            Certifications: {skill.certifications.join(', ')}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                ))}
                {(!profile.skills || profile.skills.length === 0) && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="body2" color="text.secondary">
                      No skills added yet
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>

          {/* Portfolio Section */}
          <Card>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6">Portfolio</Typography>
                {isOwnProfile && (
                  <IconButton color="primary" onClick={() => setPortfolioDialog(true)}>
                    <AddIcon />
                  </IconButton>
                )}
              </Box>
              <Grid container spacing={2}>
                {profile.portfolio?.map((item: PortfolioItem) => (
                  <Grid size={{ xs: 12, sm: 6 }} key={item._id}>
                    <Card variant="outlined">
                      <CardContent>
                        <Typography variant="subtitle1" fontWeight="bold">
                          {item.title}
                        </Typography>
                        <Chip label={item.category} size="small" sx={{ mt: 1 }} />
                        <Typography variant="body2" color="text.secondary" mt={1}>
                          {item.description}
                        </Typography>
                        {item.client && (
                          <Typography variant="caption" display="block" mt={1}>
                            Client: {item.client}
                          </Typography>
                        )}
                        {item.location && (
                          <Typography variant="caption" display="block">
                            Location: {item.location}
                          </Typography>
                        )}
                        <Typography variant="caption" color="text.secondary" display="block" mt={1}>
                          Completed: {new Date(item.completedDate).toLocaleDateString()}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
                {(!profile.portfolio || profile.portfolio.length === 0) && (
                  <Grid size={{ xs: 12 }}>
                    <Typography variant="body2" color="text.secondary">
                      No portfolio items added yet
                    </Typography>
                  </Grid>
                )}
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Column */}
        <Grid size={{ xs: 12, md: 4 }}>
          {/* Work Information */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Work Information
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Box display="flex" flexDirection="column" gap={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Experience
                  </Typography>
                  <Typography variant="body1">
                    {profile.experience || 0} years
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Hourly Rate
                  </Typography>
                  <Typography variant="body1">
                    ₹{profile.hourlyRate || 0}/hour
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Availability
                  </Typography>
                  <Chip
                    label={profile.availability || 'Not specified'}
                    size="small"
                    color={profile.availability === 'available' ? 'success' : 'default'}
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Completed Jobs
                  </Typography>
                  <Typography variant="body1">
                    {profile.completedJobs || 0}
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>

          {/* Languages */}
          {profile.languages && profile.languages.length > 0 && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <LanguageIcon color="action" />
                  <Typography variant="h6">Languages</Typography>
                </Box>
                <Box display="flex" flexWrap="wrap" gap={1}>
                  {profile.languages.map((lang: string, index: number) => (
                    <Chip key={index} label={lang} size="small" />
                  ))}
                </Box>
              </CardContent>
            </Card>
          )}

          {/* Education */}
          {profile.education && (
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" gap={1} mb={2}>
                  <SchoolIcon color="action" />
                  <Typography variant="h6">Education</Typography>
                </Box>
                <Typography variant="subtitle1" fontWeight="bold">
                  {profile.education.degree}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {profile.education.institute}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {profile.education.year}
                </Typography>
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Add Skill Dialog */}
      <Dialog open={skillDialog} onClose={() => setSkillDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add New Skill</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField
              label="Skill Name"
              fullWidth
              value={skillForm.name}
              onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
            />
            <TextField
              label="Category"
              select
              fullWidth
              value={skillForm.category}
              onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
            >
              <MenuItem value="Construction">Construction</MenuItem>
              <MenuItem value="Electrical">Electrical</MenuItem>
              <MenuItem value="Plumbing">Plumbing</MenuItem>
              <MenuItem value="Carpentry">Carpentry</MenuItem>
              <MenuItem value="Painting">Painting</MenuItem>
              <MenuItem value="Cleaning">Cleaning</MenuItem>
              <MenuItem value="Manufacturing">Manufacturing</MenuItem>
              <MenuItem value="Other">Other</MenuItem>
            </TextField>
            <TextField
              label="Years of Experience"
              type="number"
              fullWidth
              value={skillForm.experienceYears}
              onChange={(e) => setSkillForm({ ...skillForm, experienceYears: parseInt(e.target.value) })}
            />
            <TextField
              label="Proficiency Level"
              select
              fullWidth
              value={skillForm.proficiencyLevel}
              onChange={(e) => setSkillForm({ ...skillForm, proficiencyLevel: e.target.value as any })}
            >
              <MenuItem value="beginner">Beginner</MenuItem>
              <MenuItem value="intermediate">Intermediate</MenuItem>
              <MenuItem value="expert">Expert</MenuItem>
              <MenuItem value="master">Master</MenuItem>
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSkillDialog(false)}>Cancel</Button>
          <Button onClick={handleAddSkill} variant="contained">
            Add Skill
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default EmployeeProfile;

