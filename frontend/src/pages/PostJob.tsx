import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  InputAdornment,
  Paper,
  Stepper,
  Step,
  StepLabel,
  IconButton,
} from '@mui/material';
import { Add, Remove, ArrowBack, ArrowForward } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import jobService from '../services/job.service';
import { toast } from 'react-toastify';

const jobSchema = z.object({
  title: z.string().min(10, 'Title must be at least 10 characters'),
  description: z.string().min(50, 'Description must be at least 50 characters'),
  category: z.string().min(1, 'Category is required'),
  jobType: z.string(),
  experienceLevel: z.string(),
  workHours: z.string(),
  minSalary: z.string().min(1, 'Minimum salary is required'),
  maxSalary: z.string().min(1, 'Maximum salary is required'),
  paymentType: z.string(),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zipCode: z.string().optional(),
  deadline: z.string().optional(),
});

type JobFormData = z.infer<typeof jobSchema>;

const PostJob: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [skills, setSkills] = useState<string[]>([]);
  const [currentSkill, setCurrentSkill] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const steps = ['Basic Information', 'Job Details', 'Location & Timeline'];

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm<JobFormData>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      workHours: 'flexible',
      paymentType: 'monthly',
    },
  });

  const handleNext = async () => {
    let fieldsToValidate: (keyof JobFormData)[] = [];
    
    if (activeStep === 0) {
      fieldsToValidate = ['title', 'description', 'category'];
    } else if (activeStep === 1) {
      fieldsToValidate = ['jobType', 'experienceLevel', 'workHours', 'minSalary', 'maxSalary', 'paymentType'];
    }

    const isValid = await trigger(fieldsToValidate);
    
    if (isValid && activeStep === 1 && skills.length === 0) {
      toast.error('Please add at least one required skill');
      return;
    }

    if (isValid) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const addSkill = () => {
    if (currentSkill.trim() && !skills.includes(currentSkill.trim())) {
      setSkills([...skills, currentSkill.trim()]);
      setCurrentSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const onSubmit = async (data: JobFormData) => {
    if (skills.length === 0) {
      toast.error('Please add at least one required skill');
      return;
    }

    setSubmitting(true);
    try {
      const jobData = {
        title: data.title,
        description: data.description,
        category: data.category,
        skills: skills, // Backend expects 'skills' array
        jobType: 'onsite' as 'onsite' | 'remote' | 'hybrid',
        duration: {
          value: 30,
          unit: 'days' as 'hours' | 'days' | 'weeks' | 'months'
        },
        budget: {
          type: (data.paymentType === 'hourly' ? 'hourly' : 'fixed') as 'fixed' | 'hourly',
          amount: parseFloat(data.maxSalary),
          currency: 'INR',
          isNegotiable: true
        },
        location: {
          address: data.address,
          city: data.city,
          state: data.state,
          country: 'India',
          pincode: data.zipCode || '',
          coordinates: {
            type: 'Point' as const,
            coordinates: [0, 0] as [number, number]
          }
        },
        urgency: 'flexible' as 'immediate' | 'within_week' | 'within_month' | 'flexible',
        workSchedule: {
          startDate: new Date().toISOString(),
        },
        expiresAt: data.deadline ? new Date(data.deadline).toISOString() : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
      };

      const response = await jobService.createJob(jobData);
      toast.success('Job posted successfully!');
      navigate(`/jobs/${response.data!._id}`);
    } catch (error: any) {
      console.error('Job posting error:', error);
      const errorData = error.response?.data;
      
      // Show specific validation errors if available
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        errorData.errors.forEach((err: any) => {
          const message = typeof err === 'string' ? err : err.message;
          toast.error(message);
        });
      } else {
        const errorMessage = errorData?.message || error.message || 'Failed to post job';
        toast.error(errorMessage);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Button 
        startIcon={<ArrowBack />} 
        onClick={() => navigate('/dashboard')}
        sx={{ mb: 3 }}
      >
        Back to Dashboard
      </Button>

      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
          Post a New Job
        </Typography>
        <Typography color="text.secondary" sx={{ mb: 4 }}>
          Find the perfect candidate for your position
        </Typography>

        {/* Stepper */}
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Step 1: Basic Information */}
          {activeStep === 0 && (
            <Box>
              <TextField
                fullWidth
                label="Job Title *"
                placeholder="e.g., Senior Electrician for Residential Project"
                margin="normal"
                {...register('title')}
                error={!!errors.title}
                helperText={errors.title?.message}
              />

              <TextField
                fullWidth
                multiline
                rows={6}
                label="Job Description *"
                placeholder="Describe the job responsibilities, requirements, and what you're looking for..."
                margin="normal"
                {...register('description')}
                error={!!errors.description}
                helperText={errors.description?.message}
              />

              <FormControl fullWidth margin="normal" error={!!errors.category}>
                <InputLabel>Category *</InputLabel>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <Select {...field} label="Category *">
                      <MenuItem value="Construction & Infrastructure">Construction & Infrastructure</MenuItem>
                      <MenuItem value="Manufacturing & Fabrication">Manufacturing & Fabrication</MenuItem>
                      <MenuItem value="Automotive & Auto Components">Automotive & Auto Components</MenuItem>
                      <MenuItem value="Electrical & Electronics">Electrical & Electronics</MenuItem>
                      <MenuItem value="Healthcare & Medical Equipment">Healthcare & Medical Equipment</MenuItem>
                      <MenuItem value="Food Processing">Food Processing</MenuItem>
                      <MenuItem value="Textile & Apparel">Textile & Apparel</MenuItem>
                      <MenuItem value="Logistics & Warehousing">Logistics & Warehousing</MenuItem>
                      <MenuItem value="Renewable Energy">Renewable Energy</MenuItem>
                      <MenuItem value="Heavy Machinery">Heavy Machinery</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  )}
                />
                {errors.category && (
                  <Typography variant="caption" color="error">
                    {errors.category.message}
                  </Typography>
                )}
              </FormControl>
            </Box>
          )}

          {/* Step 2: Job Details */}
          {activeStep === 1 && (
            <Box>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Job Type *</InputLabel>
                    <Controller
                      name="jobType"
                      control={control}
                      render={({ field }) => (
                        <Select {...field} label="Job Type *">
                          <MenuItem value="full-time">Full Time</MenuItem>
                          <MenuItem value="part-time">Part Time</MenuItem>
                          <MenuItem value="contract">Contract</MenuItem>
                          <MenuItem value="temporary">Temporary</MenuItem>
                          <MenuItem value="freelance">Freelance</MenuItem>
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Experience Level *</InputLabel>
                    <Controller
                      name="experienceLevel"
                      control={control}
                      render={({ field }) => (
                        <Select {...field} label="Experience Level *">
                          <MenuItem value="entry">Entry Level</MenuItem>
                          <MenuItem value="intermediate">Intermediate</MenuItem>
                          <MenuItem value="expert">Expert</MenuItem>
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Work Hours *</InputLabel>
                    <Controller
                      name="workHours"
                      control={control}
                      render={({ field }) => (
                        <Select {...field} label="Work Hours *">
                          <MenuItem value="flexible">Flexible</MenuItem>
                          <MenuItem value="fixed">Fixed</MenuItem>
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth margin="normal">
                    <InputLabel>Payment Type *</InputLabel>
                    <Controller
                      name="paymentType"
                      control={control}
                      render={({ field }) => (
                        <Select {...field} label="Payment Type *">
                          <MenuItem value="hourly">Hourly</MenuItem>
                          <MenuItem value="daily">Daily</MenuItem>
                          <MenuItem value="weekly">Weekly</MenuItem>
                          <MenuItem value="monthly">Monthly</MenuItem>
                          <MenuItem value="fixed">Fixed Project</MenuItem>
                        </Select>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Minimum Salary *"
                    margin="normal"
                    {...register('minSalary')}
                    error={!!errors.minSalary}
                    helperText={errors.minSalary?.message}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="Maximum Salary *"
                    margin="normal"
                    {...register('maxSalary')}
                    error={!!errors.maxSalary}
                    helperText={errors.maxSalary?.message}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                    }}
                  />
                </Grid>
              </Grid>

              {/* Skills */}
              <Box sx={{ mt: 3 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Required Skills *
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <TextField
                    fullWidth
                    placeholder="Add a skill (e.g., Electrical wiring, Plumbing)"
                    value={currentSkill}
                    onChange={(e) => setCurrentSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <Button variant="outlined" onClick={addSkill} startIcon={<Add />}>
                    Add
                  </Button>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {skills.map((skill, idx) => (
                    <Chip
                      key={idx}
                      label={skill}
                      onDelete={() => removeSkill(skill)}
                      color="primary"
                    />
                  ))}
                </Box>
                {skills.length === 0 && (
                  <Typography variant="caption" color="text.secondary">
                    Add at least one required skill
                  </Typography>
                )}
              </Box>
            </Box>
          )}

          {/* Step 3: Location & Timeline */}
          {activeStep === 2 && (
            <Box>
              <TextField
                fullWidth
                label="Address *"
                placeholder="Street address, building name, etc."
                margin="normal"
                {...register('address')}
                error={!!errors.address}
                helperText={errors.address?.message}
              />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="City *"
                    margin="normal"
                    {...register('city')}
                    error={!!errors.city}
                    helperText={errors.city?.message}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="State *"
                    margin="normal"
                    {...register('state')}
                    error={!!errors.state}
                    helperText={errors.state?.message}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="ZIP Code"
                    margin="normal"
                    {...register('zipCode')}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    type="date"
                    label="Application Deadline"
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                    {...register('deadline')}
                  />
                </Grid>
              </Grid>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
                Review your job posting before publishing. You can edit it later if needed.
              </Typography>
            </Box>
          )}

          {/* Navigation Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={activeStep === 0}
              onClick={handleBack}
              startIcon={<ArrowBack />}
            >
              Back
            </Button>

            {activeStep < steps.length - 1 ? (
              <Button
                variant="contained"
                onClick={handleNext}
                endIcon={<ArrowForward />}
              >
                Next
              </Button>
            ) : (
              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
              >
                {submitting ? 'Posting...' : 'Post Job'}
              </Button>
            )}
          </Box>
        </form>
      </Paper>
    </Container>
  );
};

export default PostJob;
