const MAX_BIO_LENGTH = 1000
const MAX_AVATAR_URL_LENGTH = 2048

function validateProfileUpdate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Send profile changes as a JSON object.' }
  }

  const keys = Object.keys(body)
  if (!keys.length || keys.some((key) => !['bio', 'avatarUrl', 'profileVisibility'].includes(key))) {
    return { error: 'Update bio, avatarUrl, and/or profileVisibility only.' }
  }

  const updates = {}
  if (Object.hasOwn(body, 'bio')) {
    if (typeof body.bio !== 'string') {
      return { error: 'Bio must be text.' }
    }

    const bio = body.bio.trim()
    if (bio.length > MAX_BIO_LENGTH) {
      return { error: `Bio must be ${MAX_BIO_LENGTH} characters or fewer.` }
    }
    updates.bio = bio
  }

  if (Object.hasOwn(body, 'avatarUrl')) {
    if (typeof body.avatarUrl !== 'string') {
      return { error: 'Avatar must be an HTTPS image URL.' }
    }

    const avatarUrl = body.avatarUrl.trim()
    if (avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
      return { error: 'Avatar URL is too long.' }
    }
    if (avatarUrl) {
      let parsedUrl
      try {
        parsedUrl = new URL(avatarUrl)
      } catch {
        return { error: 'Enter a valid HTTPS avatar URL.' }
      }

      if (parsedUrl.protocol !== 'https:' || !parsedUrl.hostname || parsedUrl.username || parsedUrl.password) {
        return { error: 'Avatar URL must use HTTPS and cannot include credentials.' }
      }
    }
    updates.avatarUrl = avatarUrl
  }

  if (Object.hasOwn(body, 'profileVisibility')) {
    if (!['Public', 'Friends-Only'].includes(body.profileVisibility)) {
      return { error: 'Profile visibility must be Public or Friends-Only.' }
    }
    updates.profileVisibility = body.profileVisibility
  }

  return { updates }
}

module.exports = { MAX_BIO_LENGTH, validateProfileUpdate }
