const MAX_BIO_LENGTH = 1000
const MAX_AVATAR_URL_LENGTH = 2048
const MAX_AVATAR_BYTES = 1024 * 1024
const MAX_AVATAR_DATA_URL_LENGTH = 4 * Math.ceil(MAX_AVATAR_BYTES / 3) + 32

function isValidAvatarDataUrl(value) {
  const match = /^data:image\/(png|jpeg|webp|gif);base64,([A-Za-z0-9+/]+={0,2})$/.exec(value)
  if (!match || value.length > MAX_AVATAR_DATA_URL_LENGTH) return false

  const [, format, encoded] = match
  const bytes = Buffer.from(encoded, 'base64')
  if (bytes.length > MAX_AVATAR_BYTES || bytes.toString('base64') !== encoded) return false

  if (format === 'png') return bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  if (format === 'jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (format === 'gif') return ['GIF87a', 'GIF89a'].includes(bytes.subarray(0, 6).toString('ascii'))
  return bytes.length >= 12 &&
    bytes.subarray(0, 4).toString('ascii') === 'RIFF' &&
    bytes.subarray(8, 12).toString('ascii') === 'WEBP'
}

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
      return { error: 'Avatar must be an HTTPS image URL or a supported image upload.' }
    }

    const avatarUrl = body.avatarUrl.trim()
    if (avatarUrl.startsWith('data:')) {
      if (!isValidAvatarDataUrl(avatarUrl)) {
        return { error: 'Upload a valid PNG, JPEG, WebP, or GIF image no larger than 1 MB.' }
      }
    } else if (avatarUrl.length > MAX_AVATAR_URL_LENGTH) {
      return { error: 'Avatar URL is too long.' }
    } else if (avatarUrl) {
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

module.exports = { MAX_BIO_LENGTH, MAX_AVATAR_BYTES, validateProfileUpdate }
