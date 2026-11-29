const validateField = (field, rule, value) => {
  const errors = [];
  const isMissing = value === undefined || value === null || value === '';

  if (rule.required && isMissing) {
    errors.push(`${field} is required`);
    return errors;
  }

  if (isMissing) return errors;

  if (rule.type === 'string' && typeof value !== 'string') {
    errors.push(`${field} must be a string`);
    return errors;
  }

  if (rule.type === 'number' && (typeof value !== 'number' || Number.isNaN(value))) {
    errors.push(`${field} must be a valid number`);
    return errors;
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (rule.minLength !== undefined && trimmed.length < rule.minLength) {
      errors.push(`${field} must be at least ${rule.minLength} characters`);
    }
    if (rule.maxLength !== undefined && trimmed.length > rule.maxLength) {
      errors.push(`${field} must not exceed ${rule.maxLength} characters`);
    }
    if (rule.match && !rule.match.test(trimmed)) {
      errors.push(rule.matchMessage || `${field} format is invalid`);
    }
  }

  if (typeof value === 'number') {
    if (rule.min !== undefined && value < rule.min) {
      errors.push(`${field} must be at least ${rule.min}`);
    }
    if (rule.max !== undefined && value > rule.max) {
      errors.push(`${field} must be at most ${rule.max}`);
    }
  }

  if (rule.enum && !rule.enum.includes(value)) {
    errors.push(`${field} must be one of: ${rule.enum.join(', ')}`);
  }

  return errors;
};

const validate = (schema) => (req, res, next) => {
  const errors = [];
  const body = req.body || {};

  for (const [field, rule] of Object.entries(schema)) {
    let value = body[field];
    if ((value === undefined || value === null || value === '') && rule.alias) {
      value = body[rule.alias];
    }
    errors.push(...validateField(field, rule, value));
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation Error',
      errors,
    });
  }

  return next();
};

const schemas = {
  register: {
    name: { required: true, type: 'string', minLength: 2 },
    email: {
      required: true,
      type: 'string',
      match: /^\S+@\S+\.\S+$/,
      matchMessage: 'Invalid email format',
    },
    password: { required: true, type: 'string', minLength: 6 },
    role: {
      required: false,
      type: 'string',
      enum: ['super_admin', 'investigator', 'prosecutor', 'forensic_analyst'],
    },
  },
  login: {
    email: {
      required: true,
      type: 'string',
      match: /^\S+@\S+\.\S+$/,
      matchMessage: 'Invalid email format',
    },
    password: { required: true, type: 'string' },
  },
  createCase: {
    title: { required: true, type: 'string', minLength: 3 },
    description: { required: true, type: 'string', minLength: 5 },
    category: {
      required: true,
      type: 'string',
      enum: ['cybercrime', 'fraud', 'homicide', 'narcotics', 'theft', 'forensics', 'other'],
    },
    priority: {
      required: false,
      type: 'string',
      enum: ['low', 'medium', 'high', 'critical'],
    },
    department: { required: true, type: 'string' },
  },
  createEvidence: {
    title: { required: true, type: 'string', minLength: 2 },
    type: {
      required: true,
      type: 'string',
      enum: ['document', 'image', 'video', 'audio', 'text', 'binary', 'article'],
    },
    source: {
      required: true,
      type: 'string',
      enum: ['web_ingest', 'manual_upload', 'case_import', 'api_intake', 'bulk_ingest'],
    },
    caseId: { required: true, alias: 'case', type: 'string' },
  },
  createReport: {
    evidenceId: { required: true, alias: 'evidence', type: 'string' },
    findings: { required: true, type: 'string', minLength: 5 },
    conclusion: {
      required: true,
      type: 'string',
      enum: ['genuine', 'tampered', 'inconclusive', 'requires_further_analysis'],
    },
    confidence: { required: true, type: 'number', min: 0, max: 1 },
    status: { required: false, type: 'string', enum: ['draft', 'submitted'] },
  },
  createWarrant: {
    caseId: { required: true, alias: 'case', type: 'string' },
    type: {
      required: true,
      type: 'string',
      enum: ['search', 'seizure', 'surveillance', 'arrest', 'subpoena'],
    },
    justification: { required: true, type: 'string', minLength: 20 },
    targetDescription: { required: true, type: 'string', minLength: 3 },
    urgency: { required: false, type: 'string', enum: ['routine', 'urgent', 'emergency'] },
  },
};

module.exports = { validate, schemas };
