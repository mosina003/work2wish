import React from 'react';
import { Container, Typography, Button, Box, Grid, Card, CardContent, Avatar } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import StarIcon from '@mui/icons-material/Star';
import PersonIcon from '@mui/icons-material/Person';
import BusinessIcon from '@mui/icons-material/Business';
import WorkIcon from '@mui/icons-material/Work';
import { ROUTES } from '../config/constants';
import tokenService from '../utils/tokenService';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const isAuthenticated = tokenService.isAuthenticated();

  const employeeFeatures = [
    'Verified companies',
    'Review companies with ratings and reviews',
    'Prior request for better planning',
    'Time driven decisions',
    'Smart algorithm for aligning relevant jobs',
    'Ease of work tracking',
    'Accounting & Payment made easy',
    'Hassle free experience',
    'Encashing free time for personal success',
  ];

  const employerFeatures = [
    'Verified candidates',
    'Review profile with ratings and reviews',
    'Prior confirmation for better planning',
    'Time driven decisions',
    'Smart algorithm for aligning relevant skills',
    'Ease of work tracking',
    'Accounting & Payment made easy',
    'Hassle free experience',
    'Supporting the bottom line for success',
  ];

  const howItWorks = [
    'Employers can outline job requirements and specify necessary skill sets in a profile.',
    "Contract specifications and budget can be posted for freelancers to review.",
    "Work2Wish's algorithm matches freelancers based on proximity and skills, ensuring the perfect match for the job.",
    'The work log feature allows employers to easily track the progress of their projects.',
    'Employers can seamlessly pay freelancers the requested amount upon job completion.',
    'Experience efficiency, convenience, and the ideal freelancer-employer connection with Work2Wish.',
  ];

  const whyUs = [
    { title: 'Innovation', icon: '💡' },
    { title: 'Reliability', icon: '🛡️' },
    { title: 'Transparency', icon: '🔍' },
    { title: 'Quality', icon: '⭐' },
    { title: 'User-Friendliness', icon: '👥' },
    { title: 'Customer-Support', icon: '💬' },
  ];

  const stats = [
    { value: '+100', label: 'Employers', icon: <BusinessIcon /> },
    { value: '+1222', label: 'Users', icon: <PersonIcon /> },
    { value: '+14', label: 'Year Experience', icon: <StarIcon /> },
    { value: '+1000', label: 'Active Posts', icon: <WorkIcon /> },
  ];

  const industries = [
    'Renewable Energy (Solar and Wind)',
    'Food Processing',
    'Textile and Apparel',
    'Construction Equipment and Heavy Machinery',
    'Healthcare and Medical Equipment Manufacturing',
    'Construction and Infrastructure',
    'Automotive and Auto Component Industry',
    'Electrical and Electronics',
    'Manufacturing & Fabrication',
    'Logistics and Warehousing',
  ];

  return (
    <Box>
      {/* Hero Section */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: { xs: 6, md: 10 },
          textAlign: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="h2" gutterBottom sx={{ fontWeight: 700 }}>
            Welcome to Work2Wish
          </Typography>
          <Typography variant="h5" sx={{ mb: 4, opacity: 0.9 }}>
            The revolutionary blue collar freelancing platform
          </Typography>
          <Typography variant="body1" sx={{ mb: 4, maxWidth: 700, mx: 'auto' }}>
            Bridging the gap between skilled employees and employers
          </Typography>
          {!isAuthenticated && (
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
                onClick={() => navigate(ROUTES.REGISTER)}
              >
                Get Started
              </Button>
              <Button
                variant="outlined"
                size="large"
                sx={{ borderColor: 'white', color: 'white', '&:hover': { borderColor: 'white' } }}
                onClick={() => navigate(ROUTES.LOGIN)}
              >
                Login
              </Button>
            </Box>
          )}
        </Container>
      </Box>

      {/* Employee & Employer Features */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Grid container spacing={6}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h4" gutterBottom color="primary" sx={{ fontWeight: 600 }}>
              EMPLOYEE
            </Typography>
            <Box sx={{ mb: 3 }}>
              {employeeFeatures.map((feature, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                  <CheckCircleIcon sx={{ color: 'success.main', mr: 1, mt: 0.5, fontSize: 20 }} />
                  <Typography variant="body1">{feature}</Typography>
                </Box>
              ))}
            </Box>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Find Job Near You
            </Typography>
            <Button variant="contained" color="primary" size="large">
              DOWNLOAD APP NOW
            </Button>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="h4" gutterBottom color="secondary" sx={{ fontWeight: 600 }}>
              EMPLOYER
            </Typography>
            <Box sx={{ mb: 3 }}>
              {employerFeatures.map((feature, index) => (
                <Box key={index} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1.5 }}>
                  <CheckCircleIcon sx={{ color: 'success.main', mr: 1, mt: 0.5, fontSize: 20 }} />
                  <Typography variant="body1">{feature}</Typography>
                </Box>
              ))}
            </Box>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              Find Skills Near You
            </Typography>
            <Button variant="contained" color="secondary" size="large">
              SIGN UP NOW
            </Button>
          </Grid>
        </Grid>
      </Container>

      {/* How We Work */}
      <Box sx={{ bgcolor: 'background.default', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 600, mb: 5 }}>
            How We Work?
          </Typography>
          <Grid container spacing={3}>
            {howItWorks.map((step, index) => (
              <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
                <Card sx={{ height: '100%' }}>
                  <CardContent>
                    <Avatar
                      sx={{
                        bgcolor: 'primary.main',
                        width: 50,
                        height: 50,
                        mb: 2,
                        fontSize: '1.5rem',
                        fontWeight: 700,
                      }}
                    >
                      {index + 1}
                    </Avatar>
                    <Typography variant="body1">{step}</Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Why Us */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
          Why Us
        </Typography>
        <Typography variant="h6" align="center" color="text.secondary" sx={{ mb: 5 }}>
          Faster & Smarter Solutions
        </Typography>
        <Grid container spacing={4}>
          {whyUs.map((item, index) => (
            <Grid key={index} size={{ xs: 6, sm: 4, md: 2 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h2" sx={{ mb: 1 }}>
                  {item.icon}
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 500 }}>
                  {item.title}
                </Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* About Section */}
      <Box sx={{ bgcolor: 'background.default', py: 8 }}>
        <Container maxWidth="lg">
          <Typography variant="h3" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Know About Us
          </Typography>
          <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
            Welcome to Work2Wish.com! We are a digital platform dedicated to making blue-collar freelancing easy and
            accessible. Our mission is to connect skilled individuals with local job opportunities without requiring them
            to leave their 9-to-5 jobs. Our goal is to empower people by providing endless earning possibilities and
            freedom of time, enabling them to enhance their lives while maintaining their professional commitments.
          </Typography>
          <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
            At Work2Wish.com, we understand the challenges faced by individuals seeking flexible work options and the
            desire to maximize their earning potential. That's why we have created a user-friendly platform that brings
            together employers and skilled workers, making it seamless for both parties to connect and collaborate.
          </Typography>
          <Button variant="contained" color="primary">
            READ MORE
          </Button>
        </Container>
      </Box>

      {/* Industries Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h4" align="center" gutterBottom sx={{ fontWeight: 600, mb: 5 }}>
          Platform Facilitates The Availability Of Endless Skills For Every Domain
        </Typography>
        <Grid container spacing={2}>
          {industries.map((industry, index) => (
            <Grid key={index} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card variant="outlined" sx={{ p: 2, textAlign: 'center' }}>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {industry}
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Stats Section */}
      <Box sx={{ bgcolor: 'background.default', py: 8 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            {stats.map((stat, index) => (
              <Grid key={index} size={{ xs: 6, md: 3 }}>
                <Card sx={{ textAlign: 'center', p: 3 }}>
                  <Box sx={{ color: 'primary.main', mb: 2 }}>{stat.icon}</Box>
                  <Typography variant="h3" color="primary" gutterBottom>
                    {stat.value}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* Testimonials */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <Typography variant="h3" align="center" gutterBottom sx={{ fontWeight: 600, mb: 5 }}>
          What People Say About Us
        </Typography>
        <Grid container spacing={4}>
          {[1, 2, 3].map((item) => (
            <Grid key={item} size={{ xs: 12, md: 4 }}>
              <Card sx={{ p: 3, height: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>E</Avatar>
                  <Box>
                    <Typography variant="h6">Elizabeth Linda</Typography>
                    <Typography variant="body2" color="text.secondary">
                      Company Manager
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
                  Lorem Ipsum Dolor Sit Amet, Consectetur Adipiscing Elit, Sed Do Eiusmod Tempor Incididunt Ut Labore Et
                  Dolore Magna Aliqua. Ut Enim Ad Minim Veniam.
                </Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      {/* Final CTA */}
      <Box
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          py: 6,
          textAlign: 'center',
        }}
      >
        <Container maxWidth="md">
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 600 }}>
            "Work 2 Wish – Where talent meets opportunity"
          </Typography>
          <Typography variant="body1" sx={{ mb: 3 }}>
            Join thousands of workers and employers building their future
          </Typography>
          {!isAuthenticated && (
            <Button
              variant="contained"
              size="large"
              sx={{ bgcolor: 'white', color: 'primary.main', '&:hover': { bgcolor: 'grey.100' } }}
              onClick={() => navigate(ROUTES.REGISTER)}
            >
              Get Started Today
            </Button>
          )}
        </Container>
      </Box>
    </Box>
  );
};

export default Home;
