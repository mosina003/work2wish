import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  InputAdornment,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Pagination,
  CircularProgress,
  IconButton,
  Drawer,
  Divider,
  Stack,
  Paper,
} from '@mui/material';
import {
  Search,
  FilterList,
  LocationOn,
  Work,
  AttachMoney,
  Business,
  Close,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import jobService from '../services/job.service';
import { Job } from '../types';
import { showError } from '../utils/toast';
import { formatCurrency, formatDate } from '../utils/formatters';

const JobList: React.FC = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  // Filters
  const [filters, setFilters] = useState({
    category: '',
    jobType: '',
    experienceLevel: '',
    minSalary: '',
    maxSalary: '',
    city: '',
    state: '',
  });

  useEffect(() => {
    fetchJobs();
  }, [page]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const filterParams: any = { page, limit: 12 };
      
      if (searchQuery) filterParams.search = searchQuery;
      if (filters.category) filterParams.category = filters.category;
      if (filters.jobType) filterParams.jobType = filters.jobType;
      if (filters.experienceLevel) filterParams.experienceLevel = filters.experienceLevel;
      if (filters.minSalary) filterParams.minSalary = parseInt(filters.minSalary);
      if (filters.maxSalary) filterParams.maxSalary = parseInt(filters.maxSalary);
      if (filters.city) filterParams.city = filters.city;
      if (filters.state) filterParams.state = filters.state;

      const response = await jobService.getJobs(filterParams);
      setJobs(response.data || []);
      if (response.pagination) {
        setTotalPages(response.pagination.totalPages);
      }
    } catch (error: any) {
      showError(error.message || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchJobs();
  };

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    setPage(1);
    setFilterDrawerOpen(false);
    fetchJobs();
  };

  const handleClearFilters = () => {
    setFilters({
      category: '',
      jobType: '',
      experienceLevel: '',
      minSalary: '',
      maxSalary: '',
      city: '',
      state: '',
    });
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
    return type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" gutterBottom>
          Browse Jobs
        </Typography>
        <Typography color="text.secondary">
          Find your next opportunity from {jobs.length} available positions
        </Typography>
      </Box>

      {/* Search and Filter Bar */}
      <Paper elevation={0} sx={{ p: 2, mb: 4, border: '1px solid', borderColor: 'divider' }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 8 }}>
            <TextField
              fullWidth
              placeholder="Search jobs by title, skills, or company..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleSearch}
              startIcon={<Search />}
            >
              Search
            </Button>
          </Grid>
          <Grid size={{ xs: 6, md: 2 }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => setFilterDrawerOpen(true)}
              startIcon={<FilterList />}
            >
              Filters
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Active Filters */}
      {Object.values(filters).some(v => v) && (
        <Box sx={{ mb: 3, display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
          <Typography variant="body2" color="text.secondary">Active Filters:</Typography>
          {filters.category && (
            <Chip label={`Category: ${filters.category}`} onDelete={() => handleFilterChange('category', '')} size="small" />
          )}
          {filters.jobType && (
            <Chip label={`Type: ${getJobTypeLabel(filters.jobType)}`} onDelete={() => handleFilterChange('jobType', '')} size="small" />
          )}
          {filters.experienceLevel && (
            <Chip label={`Experience: ${filters.experienceLevel}`} onDelete={() => handleFilterChange('experienceLevel', '')} size="small" />
          )}
          {filters.city && (
            <Chip label={`City: ${filters.city}`} onDelete={() => handleFilterChange('city', '')} size="small" />
          )}
          {(filters.minSalary || filters.maxSalary) && (
            <Chip 
              label={`Salary: ₹${filters.minSalary || '0'} - ₹${filters.maxSalary || '∞'}`} 
              onDelete={() => { handleFilterChange('minSalary', ''); handleFilterChange('maxSalary', ''); }}
              size="small" 
            />
          )}
          <Button size="small" onClick={handleClearFilters}>Clear All</Button>
        </Box>
      )}

      {/* Loading State */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Job Cards Grid */}
      {!loading && jobs.length > 0 && (
        <>
          <Grid container spacing={3}>
            {jobs.map((job) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={job._id}>
                <Card 
                  sx={{ 
                    height: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    '&:hover': { boxShadow: 4 },
                    transition: 'box-shadow 0.3s'
                  }}
                >
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 2 }}>
                      <Chip 
                        label={getJobTypeLabel(job.jobType)} 
                        size="small" 
                        color="primary" 
                        variant="outlined" 
                      />
                      <Chip 
                        label={job.experienceLevel} 
                        size="small" 
                        color={getExperienceLevelColor(job.experienceLevel)} 
                      />
                    </Box>

                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {job.title}
                    </Typography>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Business fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {job.employer.companyName || `${job.employer.profile.firstName} ${job.employer.profile.lastName}`}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <LocationOn fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {job.location.city}, {job.location.state}
                      </Typography>
                    </Box>

                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                      <AttachMoney fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(job.budget?.amount || 0)} ({job.budget?.type === 'fixed' ? 'Fixed' : 'Hourly'})
                      </Typography>
                    </Box>

                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {job.description.length > 120 ? `${job.description.substring(0, 120)}...` : job.description}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {job.skills?.slice(0, 3).map((skill, idx) => (
                        <Chip key={idx} label={skill} size="small" variant="outlined" />
                      ))}
                      {job.skills && job.skills.length > 3 && (
                        <Chip label={`+${job.skills.length - 3}`} size="small" variant="outlined" />
                      )}
                    </Box>

                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
                      Posted {formatDate(job.createdAt)}
                    </Typography>
                  </CardContent>

                  <CardActions sx={{ p: 2, pt: 0 }}>
                    <Button 
                      fullWidth 
                      variant="contained"
                      onClick={() => navigate(`/jobs/${job._id}`)}
                    >
                      View Details
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
              <Pagination 
                count={totalPages} 
                page={page} 
                onChange={(_, value) => setPage(value)}
                color="primary"
                size="large"
              />
            </Box>
          )}
        </>
      )}

      {/* Empty State */}
      {!loading && jobs.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Work sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No jobs found
          </Typography>
          <Typography color="text.secondary">
            Try adjusting your search or filters
          </Typography>
        </Box>
      )}

      {/* Filter Drawer */}
      <Drawer
        anchor="right"
        open={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
      >
        <Box sx={{ width: 320, p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Filters</Typography>
            <IconButton onClick={() => setFilterDrawerOpen(false)}>
              <Close />
            </IconButton>
          </Box>

          <Divider sx={{ mb: 3 }} />

          <Stack spacing={3}>
            <FormControl fullWidth>
              <InputLabel>Category</InputLabel>
              <Select
                value={filters.category}
                label="Category"
                onChange={(e) => handleFilterChange('category', e.target.value)}
              >
                <MenuItem value="">All Categories</MenuItem>
                <MenuItem value="Construction">Construction</MenuItem>
                <MenuItem value="Electrical">Electrical</MenuItem>
                <MenuItem value="Plumbing">Plumbing</MenuItem>
                <MenuItem value="Carpentry">Carpentry</MenuItem>
                <MenuItem value="Painting">Painting</MenuItem>
                <MenuItem value="Cleaning">Cleaning</MenuItem>
                <MenuItem value="Manufacturing">Manufacturing</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Job Type</InputLabel>
              <Select
                value={filters.jobType}
                label="Job Type"
                onChange={(e) => handleFilterChange('jobType', e.target.value)}
              >
                <MenuItem value="">All Types</MenuItem>
                <MenuItem value="full-time">Full Time</MenuItem>
                <MenuItem value="part-time">Part Time</MenuItem>
                <MenuItem value="contract">Contract</MenuItem>
                <MenuItem value="temporary">Temporary</MenuItem>
                <MenuItem value="freelance">Freelance</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Experience Level</InputLabel>
              <Select
                value={filters.experienceLevel}
                label="Experience Level"
                onChange={(e) => handleFilterChange('experienceLevel', e.target.value)}
              >
                <MenuItem value="">All Levels</MenuItem>
                <MenuItem value="entry">Entry Level</MenuItem>
                <MenuItem value="intermediate">Intermediate</MenuItem>
                <MenuItem value="expert">Expert</MenuItem>
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="City"
              value={filters.city}
              onChange={(e) => handleFilterChange('city', e.target.value)}
            />

            <TextField
              fullWidth
              label="State"
              value={filters.state}
              onChange={(e) => handleFilterChange('state', e.target.value)}
            />

            <TextField
              fullWidth
              label="Min Salary"
              type="number"
              value={filters.minSalary}
              onChange={(e) => handleFilterChange('minSalary', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
            />

            <TextField
              fullWidth
              label="Max Salary"
              type="number"
              value={filters.maxSalary}
              onChange={(e) => handleFilterChange('maxSalary', e.target.value)}
              InputProps={{
                startAdornment: <InputAdornment position="start">₹</InputAdornment>,
              }}
            />

            <Button 
              fullWidth 
              variant="contained" 
              onClick={handleApplyFilters}
              sx={{ mt: 2 }}
            >
              Apply Filters
            </Button>
            <Button 
              fullWidth 
              variant="outlined" 
              onClick={handleClearFilters}
            >
              Clear Filters
            </Button>
          </Stack>
        </Box>
      </Drawer>
    </Container>
  );
};

export default JobList;
