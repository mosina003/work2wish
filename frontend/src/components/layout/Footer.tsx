import React from 'react';
import { Box, Container, Typography, Link, Grid } from '@mui/material';

const Footer: React.FC = () => {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        px: 2,
        mt: 'auto',
        backgroundColor: (theme) =>
          theme.palette.mode === 'light' ? theme.palette.grey[200] : theme.palette.grey[800]
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="h6" gutterBottom>
              Work2Wish
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Connecting blue-collar workers with opportunities
            </Typography>
          </Grid>
          
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="h6" gutterBottom>
              For Workers
            </Typography>
            <Link href="#" variant="body2" display="block" color="text.secondary">
              Find Jobs
            </Link>
            <Link href="#" variant="body2" display="block" color="text.secondary">
              Create Profile
            </Link>
          </Grid>
          
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="h6" gutterBottom>
              For Employers
            </Typography>
            <Link href="#" variant="body2" display="block" color="text.secondary">
              Post Jobs
            </Link>
            <Link href="#" variant="body2" display="block" color="text.secondary">
              Find Workers
            </Link>
          </Grid>
          
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <Typography variant="h6" gutterBottom>
              Support
            </Typography>
            <Link href="#" variant="body2" display="block" color="text.secondary">
              Help Center
            </Link>
            <Link href="#" variant="body2" display="block" color="text.secondary">
              Contact Us
            </Link>
          </Grid>
        </Grid>
        
        <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
          © {new Date().getFullYear()} Work2Wish. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
