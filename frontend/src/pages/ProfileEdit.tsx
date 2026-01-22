import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Avatar,
  MenuItem,
  Chip,
  Divider,
  CircularProgress,
} from '@mui/material';
import {
  PhotoCamera as PhotoCameraIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import profileService from '../services/profile.service';
import tokenService from '../utils/tokenService';
import { toast } from 'react-toastify';

const ProfileEdit: React.FC = () => {
  const navigate = useNavigate();
  const user = tokenService.getUser();
  const isEmployee = user?.userType === 'employee';
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [languages, setLanguages] = useState<string[]>([]);
  const [newLanguage, setNewLanguage] = useState('');
  
  // Form Data
  const [formData, setFormData] = useState<any>({
    bio: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    experience: 0,
    hourlyRate: 0,
    availability: 'available',
    degree: '',
    institute: '',
    year: new Date().getFullYear(),
    companyName: '',
    description: '',
    industry: '',
    companySize: '',
    website: '',
    gstNumber: '',
    panNumber: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = isEmployee
        ? await profileService.getEmployeeProfile()
        : await profileService.getEmployerProfile();

      if (response.success && response.data) {
        setProfile(response.data);
        
        if (isEmployee) {
          setFormData({
            bio: response.data.profile?.bio || '',
            address: response.data.profile?.location?.address || '',
            city: response.data.profile?.location?.city || '',
            state: response.data.profile?.location?.state || '',
            pincode: response.data.profile?.location?.pincode || '',
            experience: response.data.profile?.experience || 0,
            hourlyRate: response.data.profile?.hourlyRate || 0,
            availability: response.data.profile?.availability || 'available',
            degree: response.data.profile?.education?.degree || '',
            institute: response.data.profile?.education?.institute || '',
            year: response.data.profile?.education?.year || new Date().getFullYear(),
          });
          setLanguages(response.data.profile?.languages || []);
        } else {
          setFormData({
            companyName: response.data.companyName || '',
            description: response.data.profile?.description || '',
            address: response.data.profile?.location?.address || '',
            city: response.data.profile?.location?.city || '',
            state: response.data.profile?.location?.state || '',
            pincode: response.data.profile?.location?.pincode || '',
            industry: response.data.profile?.industry || '',
            companySize: response.data.profile?.companySize || '',
            website: response.data.profile?.website || '',
            gstNumber: response.data.profile?.documents?.find((d: any) => d.type === 'gst')?.documentNumber || '',
            panNumber: response.data.profile?.documents?.find((d: any) => d.type === 'pan')?.documentNumber || '',
          });
        }
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);

      const profileData: any = {};

      if (isEmployee) {
        profileData.bio = formData.bio;
        profileData.location = {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        };
        profileData.experience = Number(formData.experience);
        profileData.hourlyRate = Number(formData.hourlyRate);
        profileData.availability = formData.availability;
        profileData.languages = languages;
        profileData.education = {
          degree: formData.degree,
          institute: formData.institute,
          year: Number(formData.year),
        };
      } else {
        profileData.companyName = formData.companyName;
        profileData.description = formData.description;
        profileData.location = {
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        };
        profileData.industry = formData.industry;
        profileData.companySize = formData.companySize;
        profileData.website = formData.website;
      }

      const response = isEmployee
        ? await profileService.updateEmployeeProfile(profileData)
        : await profileService.updateEmployerProfile(profileData);

      if (response.success) {
        toast.success('Profile updated successfully');
        navigate('/profile');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddLanguage = () => {
    if (newLanguage && !languages.includes(newLanguage)) {
      setLanguages([...languages, newLanguage]);
      setNewLanguage('');
    }
  };

  const handleRemoveLanguage = (language: string) => {
    setLanguages(languages.filter(l => l !== language));
  };

  if (loading) {
    return (
      <Container sx={{ py: 4, textAlign: 'center' }}>
        <CircularProgress />
        <Typography sx={{ mt: 2 }}>Loading profile...</Typography>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Edit Profile
        </Typography>
        <Divider sx={{ mb: 3 }} />

        {/* Profile Picture */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 4 }}>
          <Avatar
            src={profile?.profile?.avatar}
            sx={{ width: 100, height: 100 }}
          >
            {profile?.firstName?.[0]}{profile?.lastName?.[0]}
          </Avatar>
          <Button
            variant="outlined"
            startIcon={<PhotoCameraIcon />}
            component="label"
          >
            Change Photo
            <input type="file" hidden accept="image/*" />
          </Button>
        </Box>

        <form onSubmit={onSubmit}>
          <Grid container spacing={3}>
            {isEmployee ? (
              <>
                {/* Employee Fields */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Bio"
                    value={formData.bio}
                    onChange={(e) => handleChange('bio', e.target.value)}
                    multiline
                    rows={4}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Experience (Years)"
                    type="number"
                    value={formData.experience}
                    onChange={(e) => handleChange('experience', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Hourly Rate (₹)"
                    type="number"
                    value={formData.hourlyRate}
                    onChange={(e) => handleChange('hourlyRate', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    select
                    label="Availability"
                    value={formData.availability}
                    onChange={(e) => handleChange('availability', e.target.value)}
                    fullWidth
                  >
                    <MenuItem value="available">Available</MenuItem>
                    <MenuItem value="busy">Busy</MenuItem>
                    <MenuItem value="open_to_offers">Open to Offers</MenuItem>
                  </TextField>
                </Grid>

                {/* Languages */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    Languages
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mb: 1, flexWrap: 'wrap' }}>
                    {languages.map((lang) => (
                      <Chip
                        key={lang}
                        label={lang}
                        onDelete={() => handleRemoveLanguage(lang)}
                        deleteIcon={<DeleteIcon />}
                      />
                    ))}
                  </Box>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <TextField
                      value={newLanguage}
                      onChange={(e) => setNewLanguage(e.target.value)}
                      placeholder="Add language"
                      size="small"
                    />
                    <Button onClick={handleAddLanguage} startIcon={<AddIcon />}>
                      Add
                    </Button>
                  </Box>
                </Grid>

                {/* Education */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    Education
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Degree"
                    value={formData.degree}
                    onChange={(e) => handleChange('degree', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Institute"
                    value={formData.institute}
                    onChange={(e) => handleChange('institute', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Year"
                    type="number"
                    value={formData.year}
                    onChange={(e) => handleChange('year', e.target.value)}
                    fullWidth
                  />
                </Grid>
              </>
            ) : (
              <>
                {/* Employer Fields */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Company Name"
                    value={formData.companyName}
                    onChange={(e) => handleChange('companyName', e.target.value)}
                    fullWidth
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Company Description"
                    value={formData.description}
                    onChange={(e) => handleChange('description', e.target.value)}
                    multiline
                    rows={4}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="Industry"
                    value={formData.industry}
                    onChange={(e) => handleChange('industry', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    select
                    label="Company Size"
                    value={formData.companySize}
                    onChange={(e) => handleChange('companySize', e.target.value)}
                    fullWidth
                  >
                    <MenuItem value="1-10">1-10 employees</MenuItem>
                    <MenuItem value="11-50">11-50 employees</MenuItem>
                    <MenuItem value="51-200">51-200 employees</MenuItem>
                    <MenuItem value="201-500">201-500 employees</MenuItem>
                    <MenuItem value="501+">501+ employees</MenuItem>
                  </TextField>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    label="Website"
                    value={formData.website}
                    onChange={(e) => handleChange('website', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="GST Number"
                    value={formData.gstNumber}
                    onChange={(e) => handleChange('gstNumber', e.target.value)}
                    fullWidth
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    label="PAN Number"
                    value={formData.panNumber}
                    onChange={(e) => handleChange('panNumber', e.target.value)}
                    fullWidth
                  />
                </Grid>
              </>
            )}

            {/* Location (Common) */}
            <Grid size={{ xs: 12 }}>
              <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                Location
              </Typography>
            </Grid>

            <Grid size={{ xs: 12 }}>
              <TextField
                label="Address"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="City"
                value={formData.city}
                onChange={(e) => handleChange('city', e.target.value)}
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="State"
                value={formData.state}
                onChange={(e) => handleChange('state', e.target.value)}
                fullWidth
              />
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField
                label="Pincode"
                value={formData.pincode}
                onChange={(e) => handleChange('pincode', e.target.value)}
                fullWidth
              />
            </Grid>
          </Grid>

          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button
              type="submit"
              variant="contained"
              size="large"
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/profile')}
            >
              Cancel
            </Button>
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default ProfileEdit;
