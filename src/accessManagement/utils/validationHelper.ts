import { CustomError } from '../../error/customError';
import { HttpStatusCode } from 'axios';

export class ValidationHelper {
  /**
   * Validate state transitions
   */
  static validateStateTransition(
    currentState: string,
    newState: string,
    entityType: string
  ): void {
    const validTransitions: { [key: string]: string[] } = {
      'ACTIVE': ['INACTIVE', 'ARCHIVED'],
      'INACTIVE': ['ACTIVE', 'ARCHIVED'],
      'ARCHIVED': [], // Cannot transition from ARCHIVED
    };

    if (!validTransitions[currentState]) {
      throw new CustomError(
        `Invalid current state: ${currentState}`,
        HttpStatusCode.BadRequest
      );
    }

    if (!validTransitions[currentState].includes(newState)) {
      throw new CustomError(
        `Invalid state transition for ${entityType}: Cannot transition from ${currentState} to ${newState}`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate URN format
   */
  static validateUrnFormat(urn: string, entityType: string): void {
    const urnPattern = /^[a-z0-9-]+(?:[:.][a-z0-9-]+)*$/;
    
    if (!urn.match(urnPattern)) {
      throw new CustomError(
        `Invalid ${entityType} URN format. URN must be lowercase, alphanumeric with hyphens, and use dots (.) for hierarchy and colons (:) for feature separation`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate display layout type
   */
  static validateDisplayLayoutType(
    layoutType: string,
    validTypes: string[],
    fieldName: string
  ): void {
    if (!validTypes.includes(layoutType)) {
      throw new CustomError(
        `Invalid ${fieldName}: ${layoutType}. Must be one of: ${validTypes.join(', ')}`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate email format
   */
  static validateEmail(email: string): void {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    
    if (!email.match(emailPattern)) {
      throw new CustomError(
        `Invalid email format: ${email}`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate phone number format (basic validation)
   */
  static validatePhoneNumber(phone: string): void {
    const phonePattern = /^\+?[\d\s-()]+$/;
    
    if (!phone.match(phonePattern)) {
      throw new CustomError(
        `Invalid phone number format: ${phone}`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate date range
   */
  static validateDateRange(startDate: Date, endDate: Date): void {
    if (startDate >= endDate) {
      throw new CustomError(
        'Start date must be before end date',
        HttpStatusCode.BadRequest
      );
    }

    // Check if dates are reasonable (not too far in the past or future)
    const now = new Date();
    const maxPastDate = new Date(now.getFullYear() - 10, now.getMonth(), now.getDate());
    const maxFutureDate = new Date(now.getFullYear() + 10, now.getMonth(), now.getDate());

    if (startDate < maxPastDate) {
      throw new CustomError(
        'Start date cannot be more than 10 years in the past',
        HttpStatusCode.BadRequest
      );
    }

    if (endDate > maxFutureDate) {
      throw new CustomError(
        'End date cannot be more than 10 years in the future',
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate array uniqueness
   */
  static validateArrayUniqueness<T>(
    array: T[],
    getKey: (item: T) => string,
    fieldName: string
  ): void {
    const seen = new Set<string>();
    const duplicates: string[] = [];

    for (const item of array) {
      const key = getKey(item);
      if (seen.has(key)) {
        duplicates.push(key);
      }
      seen.add(key);
    }

    if (duplicates.length > 0) {
      throw new CustomError(
        `Duplicate ${fieldName}: ${duplicates.join(', ')}`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate maximum array length
   */
  static validateArrayLength<T>(
    array: T[],
    maxLength: number,
    fieldName: string
  ): void {
    if (array.length > maxLength) {
      throw new CustomError(
        `${fieldName} cannot have more than ${maxLength} items`,
        HttpStatusCode.BadRequest
      );
    }
  }

  /**
   * Validate notification structure
   */
  static validateNotifications(notifications: { type: string; email: string }[]): void {
    for (const notification of notifications) {
      if (notification.type === 'email' || notification.type === 'ALL') {
        this.validateEmail(notification.email);
      } else if (notification.type === 'sms') {
        this.validatePhoneNumber(notification.email);
      } else {
        throw new CustomError(
          `Invalid notification type: ${notification.type}. Must be 'email', 'sms', or 'ALL'`,
          HttpStatusCode.BadRequest
        );
      }
    }
  }

  /**
   * Validate tag structure
   */
  static validateTags(tags: { key: string; value: string }[]): void {
    const tagKeyPattern = /^[a-zA-Z0-9_-]+$/;
    
    for (const tag of tags) {
      if (!tag.key.match(tagKeyPattern)) {
        throw new CustomError(
          `Invalid tag key format: ${tag.key}. Tag keys can only contain letters, numbers, hyphens, and underscores`,
          HttpStatusCode.BadRequest
        );
      }

      if (tag.key.length > 50) {
        throw new CustomError(
          `Tag key '${tag.key}' exceeds maximum length of 50 characters`,
          HttpStatusCode.BadRequest
        );
      }

      if (tag.value.length > 255) {
        throw new CustomError(
          `Tag value for key '${tag.key}' exceeds maximum length of 255 characters`,
          HttpStatusCode.BadRequest
        );
      }
    }

    // Check for duplicate keys
    this.validateArrayUniqueness(tags, tag => tag.key, 'tag keys');
  }

  /**
   * Validate link structure
   */
  static validateLinks(links: { rel: string; href: string; method: string; contentType: string }[]): void {
    const validMethods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
    const validContentTypes = ['application/json', 'text/html', 'application/xml', 'text/plain'];

    for (const link of links) {
      // Validate URL format
      try {
        new URL(link.href);
      } catch {
        throw new CustomError(
          `Invalid URL format in link: ${link.href}`,
          HttpStatusCode.BadRequest
        );
      }

      // Validate HTTP method
      if (!validMethods.includes(link.method)) {
        throw new CustomError(
          `Invalid HTTP method in link: ${link.method}. Must be one of: ${validMethods.join(', ')}`,
          HttpStatusCode.BadRequest
        );
      }

      // Validate content type
      if (!validContentTypes.includes(link.contentType)) {
        throw new CustomError(
          `Invalid content type in link: ${link.contentType}. Must be one of: ${validContentTypes.join(', ')}`,
          HttpStatusCode.BadRequest
        );
      }
    }
  }
}