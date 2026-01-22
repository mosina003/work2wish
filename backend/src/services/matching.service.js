const logger = require('../utils/logger');

/**
 * Matching Service
 * Intelligent algorithm to match employees with jobs
 * 
 * Scoring Algorithm:
 * - Skills Match: 35%
 * - Location Proximity: 25%
 * - Rating & Reputation: 20%
 * - Experience Level: 10%
 * - Availability: 10%
 */

/**
 * Calculate match score between employee and job
 * @param {Object} employeeProfile - Employee profile object
 * @param {Object} job - Job object
 * @param {Object} user - User object (for location data)
 * @returns {Number} Match score (0-100)
 */
const calculateMatchScore = async (employeeProfile, job, user) => {
  try {
    let totalScore = 0;

    // 1. Skills Match (35 points)
    const skillsScore = calculateSkillsMatch(employeeProfile.skills, job.skills);
    totalScore += skillsScore * 0.35;

    // 2. Location Proximity (25 points)
    const locationScore = calculateLocationMatch(user.location, job.location);
    totalScore += locationScore * 0.25;

    // 3. Rating & Reputation (20 points)
    const ratingScore = calculateRatingMatch(employeeProfile.rating);
    totalScore += ratingScore * 0.20;

    // 4. Experience Level (10 points)
    const experienceScore = calculateExperienceMatch(
      employeeProfile.workHistory,
      job.category
    );
    totalScore += experienceScore * 0.10;

    // 5. Availability Match (10 points)
    const availabilityScore = calculateAvailabilityMatch(
      employeeProfile.availability,
      job.workSchedule
    );
    totalScore += availabilityScore * 0.10;

    return Math.round(totalScore);
  } catch (error) {
    logger.error('Calculate match score error:', error);
    return 0;
  }
};

/**
 * Calculate skills match score
 * @param {Array} employeeSkills - Employee skills array
 * @param {Array} jobSkills - Required job skills array
 * @returns {Number} Score (0-100)
 */
const calculateSkillsMatch = (employeeSkills, jobSkills) => {
  if (!jobSkills || jobSkills.length === 0) return 50; // Neutral score if no skills required

  const employeeSkillNames = employeeSkills.map(s => s.name.toLowerCase());
  const jobSkillNames = jobSkills.map(s => s.name.toLowerCase());

  let matchedSkills = 0;
  let totalWeight = 0;
  let matchedWeight = 0;

  // Calculate weighted match
  jobSkills.forEach(jobSkill => {
    const weight = jobSkill.required ? 2 : 1; // Required skills weighted 2x
    totalWeight += weight;

    const skillIndex = employeeSkillNames.indexOf(jobSkill.name.toLowerCase());
    
    if (skillIndex !== -1) {
      const employeeSkill = employeeSkills[skillIndex];
      matchedSkills++;

      // Add level bonus
      let levelBonus = 0;
      if (employeeSkill.level === 'expert') levelBonus = 1.0;
      else if (employeeSkill.level === 'advanced') levelBonus = 0.8;
      else if (employeeSkill.level === 'intermediate') levelBonus = 0.6;
      else if (employeeSkill.level === 'beginner') levelBonus = 0.4;

      matchedWeight += weight * levelBonus;
    }
  });

  // Base match percentage
  const matchPercentage = (matchedSkills / jobSkills.length) * 100;
  
  // Weighted match bonus (up to 20% bonus)
  const weightedBonus = totalWeight > 0 ? (matchedWeight / totalWeight) * 20 : 0;

  return Math.min(matchPercentage + weightedBonus, 100);
};

/**
 * Calculate location proximity score
 * @param {Object} userLocation - User location object with coordinates
 * @param {Object} jobLocation - Job location object with coordinates
 * @returns {Number} Score (0-100)
 */
const calculateLocationMatch = (userLocation, jobLocation) => {
  if (!userLocation?.coordinates || !jobLocation?.coordinates) {
    return 50; // Neutral score if location data missing
  }

  // Calculate distance using Haversine formula
  const distance = calculateDistance(
    userLocation.coordinates[1], // latitude
    userLocation.coordinates[0], // longitude
    jobLocation.coordinates[1],
    jobLocation.coordinates[0]
  );

  // Score based on distance
  if (distance <= 5) return 100;      // Within 5km
  if (distance <= 10) return 90;      // 5-10km
  if (distance <= 20) return 75;      // 10-20km
  if (distance <= 30) return 60;      // 20-30km
  if (distance <= 50) return 40;      // 30-50km
  if (distance <= 100) return 20;     // 50-100km
  return 10;                           // >100km
};

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @param {Number} lat1 - Latitude of point 1
 * @param {Number} lon1 - Longitude of point 1
 * @param {Number} lat2 - Latitude of point 2
 * @param {Number} lon2 - Longitude of point 2
 * @returns {Number} Distance in kilometers
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
};

/**
 * Convert degrees to radians
 */
const toRad = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Calculate rating match score
 * @param {Object} rating - Employee rating object
 * @returns {Number} Score (0-100)
 */
const calculateRatingMatch = (rating) => {
  if (!rating || rating.count === 0) return 50; // Neutral for new users

  const averageRating = rating.average || 0;
  const reviewCount = rating.count || 0;

  // Base score from average rating (0-5 scale to 0-100)
  let score = (averageRating / 5) * 100;

  // Reliability bonus based on review count
  if (reviewCount >= 50) score = Math.min(score + 10, 100);
  else if (reviewCount >= 20) score = Math.min(score + 7, 100);
  else if (reviewCount >= 10) score = Math.min(score + 5, 100);
  else if (reviewCount >= 5) score = Math.min(score + 3, 100);

  return Math.round(score);
};

/**
 * Calculate experience match score
 * @param {Object} workHistory - Employee work history stats
 * @param {String} jobCategory - Job category
 * @returns {Number} Score (0-100)
 */
const calculateExperienceMatch = (workHistory, jobCategory) => {
  if (!workHistory) return 50; // Neutral for new users

  const totalJobs = workHistory.totalJobsCompleted || 0;
  const successRate = workHistory.totalJobsCompleted > 0
    ? (workHistory.totalJobsCompleted / (workHistory.totalJobsCompleted + (workHistory.totalJobsCancelled || 0))) * 100
    : 50;

  // Experience level scoring
  let experienceScore = 0;
  if (totalJobs >= 100) experienceScore = 100;
  else if (totalJobs >= 50) experienceScore = 90;
  else if (totalJobs >= 20) experienceScore = 75;
  else if (totalJobs >= 10) experienceScore = 60;
  else if (totalJobs >= 5) experienceScore = 45;
  else if (totalJobs >= 1) experienceScore = 30;
  else experienceScore = 20; // New user

  // Combine experience with success rate
  const combinedScore = (experienceScore * 0.7) + (successRate * 0.3);

  return Math.round(combinedScore);
};

/**
 * Calculate availability match score
 * @param {Object} employeeAvailability - Employee availability object
 * @param {Object} jobSchedule - Job work schedule
 * @returns {Number} Score (0-100)
 */
const calculateAvailabilityMatch = (employeeAvailability, jobSchedule) => {
  if (!employeeAvailability || !jobSchedule) return 70; // Assume flexible

  let score = 0;

  // Check schedule type match
  if (jobSchedule.type === 'flexible') {
    score = 100; // Always matches flexible schedules
  } else if (jobSchedule.type === 'full-time') {
    score = employeeAvailability.fullTime ? 100 : 30;
  } else if (jobSchedule.type === 'part-time') {
    score = employeeAvailability.partTime ? 100 : 60;
  } else if (jobSchedule.type === 'contract') {
    score = 80; // Most can do contract work
  }

  // Check immediate availability bonus
  if (employeeAvailability.immediate && jobSchedule.startDate) {
    const daysUntilStart = Math.ceil(
      (new Date(jobSchedule.startDate) - new Date()) / (1000 * 60 * 60 * 24)
    );
    if (daysUntilStart <= 7) {
      score = Math.min(score + 10, 100);
    }
  }

  return score;
};

/**
 * Get recommended employees for a job
 * @param {Object} job - Job object
 * @param {Number} limit - Maximum results
 * @returns {Array} Array of employees with match scores
 */
const getRecommendedEmployees = async (job, limit = 20) => {
  try {
    const EmployeeProfile = require('../models/EmployeeProfile');
    const User = require('../models/User');

    // Find employees with matching skills
    const employeeSkills = job.skills.map(s => s.name);
    
    const employees = await EmployeeProfile.find({
      isProfileComplete: true,
      'skills.name': { $in: employeeSkills }
    })
      .populate('userId')
      .limit(limit * 2); // Get more to filter and sort

    // Calculate match scores
    const employeesWithScores = await Promise.all(
      employees.map(async (employee) => {
        const score = await calculateMatchScore(employee, job, employee.userId);
        return {
          employee,
          matchScore: score
        };
      })
    );

    // Sort by match score and return top results
    return employeesWithScores
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, limit);
  } catch (error) {
    logger.error('Get recommended employees error:', error);
    return [];
  }
};

module.exports = {
  calculateMatchScore,
  calculateSkillsMatch,
  calculateLocationMatch,
  calculateRatingMatch,
  calculateExperienceMatch,
  calculateAvailabilityMatch,
  getRecommendedEmployees
};
