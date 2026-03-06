const { client } = require("./client");
const { preprocessText } = require("../utils/text")

/**
 * Fet a item object
 * @param {string} subjectId id of the subject
 * @param {string} itemId id of the item
 * @returns 
 */
async function getItem(subjectId, itemId) {
  const { data, error } = await client
    .from('Items')
    .select('*')
    .eq('subject', subjectId)
    .eq('id', itemId)
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Get all items of a subject
 * @param {string} subjectId id of the subject
 * @returns 
 */
async function getSubjectItems(subjectId) {
  const { data, error } = await client
    .from('Items')
    .select('*')
    .eq('subject', subjectId);

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Create a new item
 * @param {string} subjectId id of the subject
 * @param {Item} item item object
 * @returns 
 */
async function createItem(subjectId, item) {
  item.answer = preprocessText(item.answer)
  if (item.options) {
    item.options = item.options.map(opt => preprocessText(opt))
  }
  const { data, error } = await client
    .from('Items')
    .insert([{ subject: subjectId, ...item }])
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Update an item
 * @param {string} subjectId id of the subject
 * @param {string} itemId id of the item
 * @param {Object} properties properties to update
 * @returns 
 */
async function updateItem(subjectId, itemId, properties) {
  const { data, error } = await client
    .from('Items')
    .update({ ...properties })
    .eq('subject', subjectId)
    .eq('id', itemId)
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

/**
 * Delete an item
 * @param {string} subjectId id of the subject
 * @param {string} itemId id of the item
 * @returns 
 */
async function deleteItem(subjectId, itemId) {
  const { data, error } = await client
    .from('Items')
    .delete()
    .eq('subject', subjectId)
    .eq('id', itemId)
    .select()
    .single();

  if (error) {
    throw error;
  }
  return data;
}

module.exports = {
  getItem,
  getSubjectItems,
  createItem,
  updateItem,
  deleteItem
};
