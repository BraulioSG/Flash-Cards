const { client } = require("./client");
const { Item } = require("./item");

/**
 * Get a subject
 * @param {string} subjectId id of the subject
 * @param {string} userId id of the user
 * @returns 
 */
async function getSubject(subjectId, userId) {
  const { data, error } = await client
    .from('Subjects')
    .select('*')
    .eq('owner', userId)
    .eq('id', subjectId)
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Get all subjects of a user
 * @param {string} userId id of the user
 * @returns 
 */
async function getUserSubjects(userId) {
  const { data, error } = await client
    .from('Subjects')
    .select('*')
    .eq('owner', userId);

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Create a subject
 * @param {string} userId id of the user
 * @param {string} title title of the subject
 * @param {string} description description of the subject
 * @returns 
 */
async function createSubject(userId, title, description) {
  title = title ?? "Untitled Subject";
  description = description ?? "No description";
  const { data, error } = await client
    .from('Subjects')
    .insert([{ owner: userId, title, description }])
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Update a subject
 * @param {string} userId id of the user
 * @param {string} subjectId id of the subject
 * @param {Object} properties properties to update
 * @returns 
 */
async function updateSubject(userId, subjectId, properties) {
  const { data, error } = await client
    .from('Subjects')
    .update(properties)
    .eq('owner', userId)
    .eq('id', subjectId)
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Delete a subject
 * @param {string} userId id of the user
 * @param {string} subjectId id of the subject
 * @returns 
 */
async function deleteSubject(userId, subjectId) {
  const { data, error } = await client
    .from('Subjects')
    .delete()
    .eq('owner', userId)
    .eq('id', subjectId)
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Check if a user is the owner of a subject
 * @param {string} userId id of the user
 * @param {string} subjectId id of the subject
 * @returns 
 */
async function isSubjectOwner(userId, subjectId) {
  const { data, error } = await client
    .from('Subjects')
    .select('owner')
    .eq('id', subjectId)
    .single();

  if (error) {
    throw error;
  }
  return data.owner === userId;
}

module.exports = {
  getSubject,
  getUserSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  isSubjectOwner
};

