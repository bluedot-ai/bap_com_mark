/*
 * @Description: 图像标注api
 * @Version: 2.0
 * @Autor: liuhongbin
 * @Date: 2022-01-05 14:12:13
 * @LastEditors: liuhongbin
 * @LastEditTime: 2022-01-07 10:47:24
 */
import request from '@/utils/request'
import { version } from './config'

/**
   * 获取任务信息
   * @param {String} spaceId
   * @param {String} annotationId
   */
export function getInfo(spaceId, annotationId) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_task/manual/${annotationId}`,
    method: 'get'
  })
}

/**
   * get image info
   * @param {String} spaceId
   * @param {String} annotationId
   * @param {String} pictureIndex
   */
export function getImgInfo(spaceId, annotationId, pictureIndex) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags/picture/${annotationId}/${pictureIndex}`,
    method: 'get'
  })
}

/**
   * get image task detail
   * @param {String} spaceId
   * @param {String} taskId
   */
export function getTaskDetail(spaceId, taskId) {
  return request({
    url: `${version}/spaces/${spaceId}/enhancement/task/${taskId}`,
    method: 'get'
  })
}

/**
   * 数据标注-获取图片标注详情
   * @param {String} spaceId
   * @param {String} params
   */
export function getPicAnnotation(spaceId, annotationId, pictureId) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags_list/pictsure/${annotationId}/${pictureId}`,
    method: 'get'
  })
}

/**
   * save image Info
   * @param {String} spaceId
   * @param {String} params
   */
export function saveImgInfo(spaceId, params) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_task/picture/save`,
    method: 'post',
    data: params
  })
}

/**
   * 数据标注-添加标签
   * @param {String} spaceId
   * @param {String} annotationId
   */
export function createTag(spaceId, params) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags`,
    method: 'post',
    data: params
  })
}

/**
   * 数据标注-删除标签
   * @param {String} spaceId
   * @param {String} params
   */
export function deleteTag(spaceId, annotationId, params) {
  return request({
    url: `${version}/spaces/${spaceId}/annotation_tags/${annotationId}`,
    method: 'delete',
    data: params
  })
}
