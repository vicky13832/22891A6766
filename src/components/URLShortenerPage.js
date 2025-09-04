import React, { useState } from 'react';
import { 
  Container, 
  TextField, 
  Button, 
  Card, 
  CardContent, 
  Typography, 
  Alert,
  Box,
  Chip
} from '@mui/material';

export const URLShortenerPage = ({ urlService, logger }) => {
  const [urls, setUrls] = useState([]);
  const [formData, setFormData] = useState({
    originalUrl: '',
    customShortCode: '',
    validityPeriod: 30
  });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccess('');

    try {
      // Client-side validation
      if (!urlService.validateURL(formData.originalUrl)) {
        setErrors({ originalUrl: 'Please enter a valid URL (must start with http:// or https://)' });
        return;
      }

      if (formData.customShortCode && formData.customShortCode.length < 3) {
        setErrors({ customShortCode: 'Custom shortcode must be at least 3 characters' });
        return;
      }

      if (formData.validityPeriod < 1) {
        setErrors({ validityPeriod: 'Validity period must be at least 1 minute' });
        return;
      }

      // Check if we already have 5 URLs
      if (urls.length >= 5) {
        setErrors({ general: 'Maximum 5 URLs can be shortened concurrently' });
        return;
      }

      const shortenedUrl = urlService.shortenUrl(
        formData.originalUrl,
        formData.customShortCode || null,
        parseInt(formData.validityPeriod)
      );

      setUrls(prev => [...prev, shortenedUrl]);
      setSuccess('URL shortened successfully!');
      setFormData({ originalUrl: '', customShortCode: '', validityPeriod: 30 });
      
      logger.info('URL creation success', { shortCode: shortenedUrl.shortCode });

    } catch (error) {
      setErrors({ general: error.message });
      logger.error('URL creation failed', { error: error.message, formData });
    }
  };

  const handleInputChange = (field) => (event) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  return (
    <Container maxWidth="md">
      <Typography variant="h4" gutterBottom>
        URL Shortener
      </Typography>
      
      <Card>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth
              label="Original URL"
              value={formData.originalUrl}
              onChange={handleInputChange('originalUrl')}
              error={!!errors.originalUrl}
              helperText={errors.originalUrl}
              margin="normal"
              required
            />
            
            <TextField
              fullWidth
              label="Custom Shortcode (Optional)"
              value={formData.customShortCode}
              onChange={handleInputChange('customShortCode')}
              error={!!errors.customShortCode}
              helperText={errors.customShortCode || "Leave empty for auto-generation"}
              margin="normal"
            />
            
            <TextField
              fullWidth
              type="number"
              label="Validity Period (Minutes)"
              value={formData.validityPeriod}
              onChange={handleInputChange('validityPeriod')}
              error={!!errors.validityPeriod}
              helperText={errors.validityPeriod || "Default: 30 minutes"}
              margin="normal"
            />
            
            <Button
              type="submit"
              variant="contained"
              fullWidth
              sx={{ mt: 2 }}
            >
              Shorten URL ({urls.length}/5)
            </Button>
          </form>
          
          {errors.general && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {errors.general}
            </Alert>
          )}
          
          {success && (
            <Alert severity="success" sx={{ mt: 2 }}>
              {success}
            </Alert>
          )}
        </CardContent>
      </Card>
      
      {urls.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h6" gutterBottom>
            Recently Created URLs
          </Typography>
          {urls.map(url => (
            <Card key={url.id} sx={{ mb: 2 }}>
              <CardContent>
                <Typography variant="body2">
                  <strong>Short URL:</strong> http://localhost:3000/{url.shortCode}
                </Typography>
                <Typography variant="body2">
                  <strong>Original:</strong> {url.originalUrl}
                </Typography>
                <Box sx={{ mt: 1 }}>
                  <Chip 
                    label={`Expires: ${new Date(url.expiryDate).toLocaleString()}`}
                    size="small"
                    variant="outlined"
                  />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Container>
  );
};