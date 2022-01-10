<!--
 * @Description: 图像标注
 * @Version: 2.0
 * @Autor: liuhongbin
 * @Date: 2022-01-06 15:08:05
 * @LastEditors: liuhongbin
 * @LastEditTime: 2022-01-07 10:51:49
-->
<template>
  <div class="manual-annotation-detail">
    <div class="detail-container">
      <div class="annotation-content" :style="{'width': `${maxWidth}px`}">
        <div class="annotation-check-box">
          <div class="annotation-operate">
            <el-button type="primary" size="mini" @click="checkHandler('up')">上一张</el-button>
            <p class="annotation-operate-number">{{ currentIndex }} /&nbsp;{{ annotationInfo.total }}</p>
            <p class="annotation-operate-skip">跳转到&nbsp;&nbsp;<input v-model="skipNumber" class="input-skip" @keyup="replaceSkipNumber($event)">&nbsp;&nbsp;张</p>
            <el-button type="primary" size="mini" @click="checkHandler('down')">下一张</el-button>
          </div>
          <el-radio-group v-model="isPolygon" class="oper-btn" @change="jumpHint">
            <el-radio label="polygon">多边形</el-radio>
            <el-radio label="rectangle">矩形</el-radio>
          </el-radio-group>
        </div>
        <div v-loading="canvasLoading" class="annotation-canvas-container" element-loading-background="rgba(0, 0, 0, 0.3)">
          <div class="annotation-canvas" :style="{'width': `${maxWidth}px`,'height': `${maxHeight}px`}">
            <!-- 画板 -->
            <canvas id="canvas" width="0" height="0"></canvas>
          </div>
        </div>
      </div>
      <div class="annotation-label" :style="{width: `calc(100% - ${maxWidth}px)`}">
        <div class="annotation-title">
          <p class="content-search-label">标签栏</p>
          <div class="operate-btn">
            <el-button type="primary" size="mini" @click="createLabel">添加标签</el-button>
            <el-button type="danger" size="mini" @click="deleteLabel">删除标签</el-button>
          </div>
        </div>
        <div class="content-tags-search">
          <el-input v-model="tagValue" placeholder="请输入标签名称" prefix-icon="el-icon-search" size="small" @input="searchTag"></el-input>
          <div v-loading="tagsLoading" class="label-list-container" :style="{'height': `${maxHeight}px`}">
            <div class="list-container-scroll">
              <div v-for="item in annotationLabelListShow" :key="item.name" class="label-list-item">
                <div class="list-item-top">
                  <p class="label-name">
                    <el-radio v-model="labelChecked" :label="item" @change="changeLabelSelected(item)"></el-radio>
                    <span class="label-tag-name">{{ item.name }}</span>
                  </p>
                  <p class="label-expend" @click="operateExpend(item)">标注记录&nbsp;<i :class="item.expend ? 'el-icon-arrow-down' : 'el-icon-arrow-right'"></i></p>
                </div>
                <div v-show="item.expend" class="label-annotation-content">
                  <ul v-if="item.tag_info.shapes.length" class="annotation-content-list">
                    <li v-for="(tagitem, index) in item.tag_info.shapes" :key="index" class="item" :title="tagitem.points">
                      <span class="del" @click="deletePoint(index,item.tag_info.shapes)">x</span>
                      {{ index+1 }}:&nbsp;&nbsp;{{ tagitem.points }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 新建标签 -->
    <CreateLabel ref="labelDialog" :pic-id="pictureId" :annotation-id="annotationId" @toGetTaskTagsList="getPicAnnotation"></CreateLabel>
    <!-- 删除标签 -->
    <DeleteLabel ref="labelDelete" :tags-list="annotationLabelList" :annotation-id="annotationId" @toGetTaskTagsList="getPicAnnotation"></DeleteLabel>
  </div>
</template>
<script>
// import { get } from 'vuex-pathify';
import CreateLabel from './components/create-label.vue'
import DeleteLabel from './components/delete-label.vue'
// api
import {
  getInfo,
  getImgInfo,
  getPicAnnotation,
  saveImgInfo
} from '@/api/image.service'

export default {
  name: 'ManualAnnotation',
  components: {
    CreateLabel,
    DeleteLabel
  },
  data() {
    return {
      tagValue: '', // 标签栏标签
      labelChecked: false,
      annotationLabelList: [], // 保存用,所有的标签列表
      annotationLabelListShow: [], // 标签列表搜索后的结果
      annotationChecked: {},
      pictureId: '', // 正在操作的图片的id
      isEdit: false, // 图片是否修改
      tagsLoading: false,
      canvasLoading: false, // canvasloading

      // 之前逻辑
      annotationId: '',
      annotationInfo: {},
      currentIndex: '', // 当前图片的index
      localPath: '',
      imgUrl: '',
      percentage: 0,
      // imgUrl: require('./test.jpg'),
      imgWidth: 0, // 图片的真实宽度
      imgHeight: 0,
      width: 0, // 用户画出框的宽度
      height: 0,
      scale: 1, // 图片缩放比例（当图片大于最大宽度和高度时需要缩放）
      maxWidth: 880, // 图片最大宽度（即外层div宽度）
      maxHeight: 600,
      mouse: {
        originX: 0, // 鼠标点击时的坐标点
        originY: 0,
        endX: 0, // 鼠标松开时的坐标点
        endY: 0
      },
      drag: false, // 判断用户是否完成拖拽行为
      points: [], // 要传给后端的所有数据
      lineColor: 'rgb(255, 0, 0)', // 框的颜色,
      imgData: '',
      collectStatus: false, // 收藏夹状态
      collectPicList: [],
      skipNumber: '', // 跳转数量
      projectInfoStatus: false,
      checked: false,
      isPolygon: 'rectangle',
      datasetStatus: false,
      form: {
        name: '',
        description: '',
        data_type: 'unstructured',
        import_method: 'server',
        file_path: ''
      },
      rules: {
        name: [
          { required: true, message: '请填写数据集名称', trigger: 'blur' },
          { pattern: /^[a-z0-9-]+$/, message: '名称只能由小写字母、数字和 - 组成' }
        ]
      },

      // 以下变量均属于画多边形框的变量
      polygonPoints: [],
      originX: '', // 多边形的第一个点的横坐标
      originY: '', // 多边形的第一个点的纵坐标
      startPointX: undefined,
      startPointY: undefined,
      endPointX: undefined,
      endPointY: undefined,
      isFinished: false, // 判断该多边形是否画完
      recognitionStatus: false,
      averageAccuracy: 0,
      space: {
        id: 'aa1ef62b-ac37-426d-9050-afd945bbeafc'
      }
    }
  },

  computed: {
    // ...get('space/*'),
    getPercentage() {
      return Math.floor(this.currentIndex / this.annotationInfo.total * 100) || 0
    }
  },
  created() {
    this.dynamicsizes()
  },
  mounted() {
    // this.annotationId = this.$route.params.id
    // this.currentIndex = this.$route.params.picIndex
    this.annotationId = 'faed26d3-6301-49f6-b27c-76bd948bad53'
    this.currentIndex = 1
    // this.initCanvas()
    this.getAnnotationInfo()
  },

  methods: {
    // 根据分辨率获取缩略图首屏数据
    dynamicsizes() {
      // 分辨率界限
      const screenBoundWidth = [801, 1025, 1281, 1367, 1441, 1601, 1681, 1921] // eslint-disable-line
      const screenBoundHeight = [601, 769, 801, 901, 1081, 1201]
      const indexWidth = screenBoundWidth.findIndex(item => item > document.body.clientWidth) // window.screen.width
      const indexHeight = screenBoundHeight.findIndex(item => item > document.body.clientHeight) // window.screen.height
      let maxWidth = 880
      let maxHeight = 600
      switch (indexWidth) {
        case 0:
          maxWidth = 420
          break
        case 1:
          maxWidth = 620
          break
        case 2:
          maxWidth = 800
          break
        case 3:
          maxWidth = 880
          break
        case 4:
          maxWidth = 960
          break
        case 5:
          maxWidth = 1100
          break
        case 6:
          maxWidth = 1120
          break
        case 7:
          maxWidth = 1300
          break
        default:
          maxWidth = 1400
      }
      switch (indexHeight) {
        case 0:
          maxHeight = 355
          break
        case 1:
          maxHeight = 400
          break
        case 2:
          maxHeight = 500
          break
        case 3:
          maxHeight = 580
          break
        case 4:
          maxHeight = 660
          break
        case 5:
          maxHeight = 780
          break
      }
      this.maxWidth = maxWidth
      this.maxHeight = maxHeight
    },
    // label选择
    changeLabelSelected(item) {
      this.annotationChecked = item
    },
    operateExpend(item) {
      item.expend = !item.expend
    },
    // 标签添加
    createLabel() {
      this.$refs.labelDialog.show()
    },
    // 删除标签
    deleteLabel() {
      this.$refs.labelDelete.show()
    },
    // 标签列表
    searchTag(val) {
      this.tagValue = val
      this.annotationLabelListShow = val ? this.annotationLabelList.filter(item => item.name.includes(val)) : this.annotationLabelList
    },
    // 获取当前标注的相关信息
    getAnnotationInfo(isStart) {
      getInfo(this.space.id, this.annotationId).then((res) => {
        this.annotationInfo = res.data
        this.averageAccuracy = res.data.average_accuracy ? Number(res.data.average_accuracy * 100).toFixed(2) : '0.00'
        this.collectPicList = res.data.collected_image_list || []
        // 收藏时不调用下面接口
        if (!isStart) {
          this.startAnnotation()
        }
      })
    },

    // 初始化canvas和相关事件
    initCanvas() {
      var canvas = document.getElementById('canvas')
      var c = canvas.getContext('2d')
      // 声明一个img对象
      var img = new Image()
      img.src = this.imgUrl

      // 图片加载完成后设定canvas大小并调用drawImage()方法
      img.onload = () => {
        console.log('图片加载', img.complete)
        this.imgWidth = img.width
        this.imgHeight = img.height
        this.transformImgSize(this.imgWidth, this.imgHeight)
        canvas.width = this.imgWidth / this.scale
        canvas.height = this.imgHeight / this.scale
        c.drawImage(img, 0, 0, canvas.width, canvas.height)
        // 获取标注
        this.getPicAnnotation()
        console.log('初始化绘制')
      }

      // 鼠标点击事件
      canvas.onmousedown = (event) => {
        if (!this.labelChecked) {
          this.$message({
            showClose: true,
            message: '请先选择标签再进行标注！',
            type: 'error'
          })
          return
        }
        if (this.isPolygon === 'rectangle') {
          // 初始化宽度和高度
          this.width = 0
          this.height = 0
          this.mouse.originX = event.offsetX
          this.mouse.originY = event.offsetY
          this.drag = true
        } else {
          // 用户选择多边形画框
          if (this.isFinished) {
            this.endPointX = undefined
            this.endPointY = undefined
            this.polygonPoints = []
          } else {
            this.endPointX = this.startPointX
            this.endPointY = this.startPointY
          }

          // 如果最后一个点和第一个点很近（即用户想让它们重合），则让最后一个点的坐标等于第一个点的坐标
          if (Math.abs(this.originX - event.offsetX) < 5 && Math.abs(this.originY - event.offsetY) < 5) {
            this.startPointX = this.originX
            this.startPointY = this.originY
            this.isFinished = true
            if (!this.checked) {
              // this.recordPolygonData("无标签");
              this.recordPolygonData(this.annotationChecked.name)
            }
            console.log('多边形点', this.polygonPoints)
            let polygonMinX = 99999999
            let polygonMaxX = 0
            let polygonMinY = 99999999
            let polygonMaxY = 0
            this.polygonPoints.forEach((item) => {
              item[0] < polygonMinX ? polygonMinX = item[0] : null
              item[0] > polygonMaxX ? polygonMaxX = item[0] : null
              item[1] < polygonMinY ? polygonMinY = item[1] : null
              item[1] > polygonMaxY ? polygonMaxY = item[1] : null
            })
            // 多边形绘制结束显示标签
            c.fillStyle = 'red'
            c.font = '14px sans-serif'
            c.fillText(this.annotationChecked.name, polygonMinX, polygonMinY + (polygonMaxY - polygonMinY) / 2)
          } else {
            this.startPointX = event.offsetX
            this.startPointY = event.offsetY
            this.isFinished = false
            this.polygonPoints.push([this.startPointX, this.startPointY])
          }
          // 记录第一个点的横纵坐标
          if (!this.endPointX) {
            this.originX = event.offsetX
            this.originY = event.offsetY
          }

          this.drawCircle(this.startPointX, this.startPointY, 2)
          this.drawLine(this.startPointX, this.startPointY, this.endPointX, this.endPointY)
        }
      }

      // 鼠标拖动事件
      canvas.onmousemove = (event) => {
        if (this.drag) {
          this.mouse.endX = event.offsetX
          this.mouse.endY = event.offsetY
          this.width = this.mouse.endX - this.mouse.originX
          this.height = this.mouse.endY - this.mouse.originY
          c.clearRect(0, 0, img.width / this.scale, img.height / this.scale)
          c.drawImage(img, 0, 0, img.width / this.scale, img.height / this.scale)
          this.drawImg()
          this.drawRect(this.mouse.originX, this.mouse.originY, this.width, this.height)
        }
      }

      // 鼠标松开事件
      canvas.onmouseup = () => {
        // 需先选择标签再进行绘制
        if (!this.labelChecked) {
          return
        }
        this.drag = false
        if (this.isPolygon === 'rectangle') {
          // if语句防止用户不小心点击了图片就记录点坐标(仅当高于5像素点时记录)
          if (Math.abs(this.width) > 5 && Math.abs(this.height) > 5) {
            if (this.checked === true) {
              this.openInputDialog()
            } else {
              // this.recordData("无标签");
              this.recordData(this.annotationChecked.name)
              this.drawImg()
            }
          } else {
            this.$message({
              showClose: true,
              message: '标注的矩形长宽不能低于5px！',
              type: 'error'
            })
            this.drawImg()
          }
        }
        if (this.isPolygon === 'polygon') {
          if (this.checked === true && this.isFinished) {
            this.openInputDialog()
          } else {
            // do nothing
          }
        }
      }
    },

    // 调整导入图片的大小
    // transformImgSize(width, height) {
    //   if (width > this.maxWidth && height > this.maxHeight) {
    //     const scaleX = width / this.maxWidth
    //     const scaleY = height / this.maxHeight
    //     this.scale = scaleX > scaleY ? scaleX : scaleY
    //   } else if (width > this.maxWidth) {
    //     this.scale = width / this.maxWidth
    //   } else if (height > this.maxHeight) {
    //     this.scale = height / this.maxHeight
    //   }
    //   console.log('scale', this.scale)
    // },
    transformImgSize(width, height) {
      if (width >= this.maxWidth && height >= this.maxHeight) {
        const scaleX = width / this.maxWidth
        const scaleY = height / this.maxHeight
        this.scale = scaleX > scaleY ? scaleX : scaleY
      } else if (width >= this.maxWidth && height < this.maxHeight) {
        this.scale = width / this.maxWidth
      } else if (height >= this.maxHeight && width < this.maxWidth) {
        this.scale = height / this.maxHeight
      } else if (width < this.maxWidth && height < this.maxHeight) {
        const scaleX = width / this.maxWidth
        const scaleY = height / this.maxHeight
        this.scale = scaleX > scaleY ? scaleX : scaleY
        console.log(11111, scaleX, scaleY, this.scale)
      }
    },
    // 画框
    drawRect(x, y, width, height) {
      var c = document.getElementById('canvas').getContext('2d')
      c.strokeStyle = this.lineColor
      c.strokeRect(x, y, width, height)
    },

    // 画线 (目前用于“多边形画框功能中，连接两个点”这个功能)
    drawLine(startX, startY, endX, endY) {
      var c = document.getElementById('canvas').getContext('2d')
      c.beginPath()
      c.strokeStyle = 'red'
      c.moveTo(startX, startY)
      c.lineTo(endX, endY)
      c.stroke()
      c.closePath()
    },

    // 画圆 （目前用于“多边形画框功能中，点击后出现一个点”这个功能）
    drawCircle(x, y, r) {
      var c = document.getElementById('canvas').getContext('2d')
      c.beginPath()
      c.strokeStyle = 'red'
      c.arc(x, y, r, 0, 2 * Math.PI)
      c.fillStyle = 'red'
      c.fill()
      c.closePath()
    },

    // 输入标注名称
    openInputDialog() {
      this.$prompt('请输入标注名称', '', {
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(({ value }) => {
        if (!value) {
          this.$message({
            showClose: true,
            message: '标注名称不能为空！',
            type: 'error'
          })
        } else if (this.isPolygon === 'rectangle') {
          this.recordData(value)
        } else {
          this.recordPolygonData(value)
        }
        this.drawImg()
      }).catch(() => {
        this.drawImg()
      })
    },

    // 根据已有点绘制打标图形
    drawImg() {
      var canvas = document.getElementById('canvas')
      var c = canvas.getContext('2d')
      // 声明一个img对象
      var img = new Image()
      img.src = this.imgUrl
      c.drawImage(img, 0, 0, img.width / this.scale, img.height / this.scale)

      console.log('annotationLabelList', this.annotationLabelList)
      this.annotationLabelList.forEach((annotationItem) => {
        // 绘制
        annotationItem.tag_info.shapes.forEach((shapeItem) => {
          let previousPointX = 0
          let previousPointY = 0
          const firstPointX = shapeItem.points[0][0]
          const firstPointY = shapeItem.points[0][1]
          // 多边形
          let polygonMinX = 99999999
          let polygonMaxX = 0
          let polygonMinY = 99999999
          let polygonMaxY = 0
          shapeItem.points.forEach((item) => {
            this.drawCircle(item[0], item[1], 2)
            if (previousPointX === 0) {
              previousPointX = item[0]
              previousPointY = item[1]
            } else {
              this.drawLine(item[0], item[1], previousPointX, previousPointY)
              previousPointX = item[0]
              previousPointY = item[1]
            }
            // 图形label位置计算
            item[0] < polygonMinX ? polygonMinX = item[0] : null
            item[0] > polygonMaxX ? polygonMaxX = item[0] : null
            item[1] < polygonMinY ? polygonMinY = item[1] : null
            item[1] > polygonMaxY ? polygonMaxY = item[1] : null
          })
          // 标签绘制
          c.fillStyle = 'red'
          c.font = '14px sans-serif'
          c.fillText(annotationItem.name, polygonMinX, polygonMinY + (polygonMaxY - polygonMinY) / 2)

          this.drawLine(previousPointX, previousPointY, firstPointX, firstPointY)
        })
      })
    },

    // 将相关数据存入points变量传给后端(矩形)
    recordData() {
      this.isEdit = true
      const x1 = this.mouse.originX
      const y1 = this.mouse.originY
      const x2 = this.mouse.originX + this.width
      const y2 = this.mouse.originY
      const x3 = this.mouse.originX + this.width
      const y3 = this.mouse.originY + this.height
      const x4 = this.mouse.originX
      const y4 = this.mouse.originY + this.height

      const points = [
        [x1, y1],
        [x2, y2],
        [x3, y3],
        [x4, y4]
      ]

      const imageWidth = String(this.imgWidth)
      const imageHeight = String(this.imgHeight)

      const shapesItem = {
        points: points,
        line_color: [255, 0, 0],
        shape_text: '',
        shape_type: 'rectangle'

      }
      const property = {
        image_height: imageHeight,
        image_width: imageWidth
      }
      this.annotationChecked.property = property
      // console.log(this.annotationChecked, shapesItem);
      this.annotationChecked.tag_info.shapes.push(shapesItem)
      console.log(this.annotationChecked)
    },

    // 将相关数据存入points变量传给后端(多边形)
    recordPolygonData() {
      this.isEdit = true
      const points = this.polygonPoints

      const imageWidth = String(this.imgWidth)
      const imageHeight = String(this.imgHeight)

      const shapesItem = {
        points: points,
        line_color: [255, 0, 0],
        shape_text: '',
        shape_type: 'polygon'
      }
      const property = {
        image_height: imageHeight,
        image_width: imageWidth
      }
      this.annotationChecked.property = property
      // console.log(this.annotationChecked, shapesItem);
      this.annotationChecked.tag_info.shapes.push(shapesItem)
    },

    // 重写points的结构, 转换成符合后端需求的格式。（此段代码可以优化 -> 与recordData/recordPolygonData方法合并）
    convertData() {
      const imageHeight = this.points[0].image_height
      const imageWidth = this.points[0].image_width
      const index = this.points[0].index
      const imagePath = this.points[0].image_path
      const lineColor = this.points[0].line_color

      // 因为图片可能缩放，要将坐标点根据scale参数转换成原图的坐标点
      const shapes = []
      this.points.forEach((element) => {
        const points = []
        if (this.scale !== 1) {
          element.shapes.points.forEach((item) => {
            // points.push([item[0] * this.scale, item[1] * this.scale]);
            points.push([
              Math.round(item[0] * this.scale),
              Math.round(item[1] * this.scale)
            ])
          })
          shapes.push({
            label: element.shapes.label,
            points: points,
            shape_type: element.shapes.shape_type
          })
        } else {
          shapes.push({
            label: element.shapes.label,
            points: element.shapes.points,
            shape_type: element.shapes.shape_type
          })
        }
      })

      const newData = {
        image_height: imageHeight,
        image_path: imagePath,
        image_width: imageWidth,
        index: index,
        line_color: lineColor,
        shapes: shapes
      }

      return newData
    },

    // 获取图片信息
    getImgInfo(index) {
      // 清除已记录的所有点
      this.points = []
      this.scale = 1
      this.isEdit = false

      this.canvasLoading = true
      getImgInfo(this.space.id, this.annotationId, index).then((res) => {
        // 获取图片标签
        this.pictureId = res.data.id
        // 本地暂时写死IP和Port
        this.currentIndex = index
        this.localPath = res.data.path
        if (window.location.hostname === 'localhost') {
          // const api = process.env.VUE_APP_API_ANNOTATION
          const api = 'http://10.50.120.3:8081'
          res.data.path = `${api}${res.data.path}`
        } else {
          res.data.path = `${window.location.origin}${res.data.path}`
        }
        this.imgData = res.data
        this.imgUrl = res.data.path
        // canvas初始化
        this.initCanvas()
      }).finally(() => {
        this.canvasLoading = false
      })
    },
    // 获取图片标注
    getPicAnnotation() {
      this.tagsLoading = true
      getPicAnnotation(this.space.id, this.annotationId, this.pictureId).then((res) => {
        res.data.picture_tags.forEach((tagItem) => {
          tagItem.expend = false
          if (tagItem.tag_info && JSON.stringify(tagItem.tag_info) !== '{}') {
            // 标注适应
            tagItem.tag_info.shapes.forEach((shapeItem) => {
              shapeItem.points.forEach((pointItem) => {
                pointItem[0] = Number((pointItem[0] / this.scale).toFixed(2))
                pointItem[1] = Number((pointItem[1] / this.scale).toFixed(2))
              })
            })
          } else {
            tagItem.tag_info = {
              shapes: []
            }
          }
        })
        this.annotationLabelList = res.data.picture_tags
        this.annotationLabelListShow = res.data.picture_tags
        // 绘制
        this.drawImg()
      }).finally(() => {
        this.tagsLoading = false
      })
    },
    startAnnotation() {
      this.points = []
      this.scale = 1

      this.getImgInfo(this.currentIndex)
    },
    // 上一页
    previousImg() {
      // 为了更新进度
      getInfo(this.space.id, this.annotationId).then((res) => {
        this.annotationInfo = res.data
        this.collectPicList = res.data.collected_image_list || []

        if (this.collectStatus && this.collectPicList.length > 0) {
          if (this.currentIndex === this.collectPicList[0]) {
            this.collectStatus = false
            this.currentIndex = Number(this.currentIndex) - 1
          } else {
            this.currentIndex = this.collectPicList[this.collectPicList.indexOf(`${this.currentIndex}`) - 1]
          }
        } else {
          this.collectStatus = false
          this.currentIndex = Number(this.imgData.index) - 1
        }
        // 边界判断
        if (this.currentIndex < 1) {
          this.currentIndex = 1
          this.$message({
            showClose: true,
            message: '当前是第一张',
            type: 'warning'
          })
        }
        // 获取图片详情
        this.getImgInfo(this.currentIndex)
      })
    },
    // 下一张
    nextImg(isInit) {
      // 为了更新进度
      getInfo(this.space.id, this.annotationId).then((res) => {
        this.annotationInfo = res.data
        this.collectPicList = res.data.collected_image_list || []
        this.averageAccuracy = Number(res.data.average_accuracy * 100).toFixed(2)
        if (this.collectStatus && this.collectPicList.length > 0) {
          if (isInit === 'init') {
            // eslint-disable-next-line
            this.currentIndex = this.collectPicList[0];
          } else if (this.currentIndex === this.collectPicList[this.collectPicList.length - 1]) {
            this.currentIndex = Number(this.currentIndex) + 1
          } else {
            this.currentIndex = this.collectPicList[this.collectPicList.indexOf(this.currentIndex) + 1]
          }
        } else {
          this.collectStatus = false
          this.currentIndex = Number(this.imgData.index) + 1
        }
        // 边界判断
        if (this.currentIndex > Number(this.annotationInfo.total)) {
          this.currentIndex = Number(this.imgData.index)
          this.$message({
            showClose: true,
            message: '当前是最后一张',
            type: 'warning'
          })
        }
        // 获取图片详情
        this.getImgInfo(this.currentIndex)
      })
    },
    saveImgInfo() {
      console.log('annotationLabelList', this.annotationLabelList)
      const annotationLabelListTemp = JSON.parse(JSON.stringify(this.annotationLabelList))
      const havePoints = annotationLabelListTemp.filter(item => item.tag_info.shapes.length > 0)
      console.log('havePoints', havePoints)
      const imgInfo = {
        annotation_info: [],
        annotation_task_id: this.annotationId,
        collected: 'False',
        marked: 'True',
        property: {},
        annotation_picture_id: this.pictureId
      }
      const annotation_info = []
      havePoints.forEach((item) => {
        if (item.property && JSON.stringify(item.property) !== '{}') {
          imgInfo.property = item.property
        }
        // 坐标点放大缩小回复
        item.tag_info.shapes.forEach((shapeItem) => {
          shapeItem.points.forEach((pointItem) => {
            pointItem[0] = Math.round(pointItem[0] * this.scale)
            pointItem[1] = Math.round(pointItem[1] * this.scale)
          })
        })
        const shapeItem = {
          tag_info: {
            shapes: item.tag_info.shapes
          },
          name: item.name,
          tag_id: item.id || ''
        }
        annotation_info.push(shapeItem)
      })
      imgInfo.annotation_info = annotation_info
      console.log('imgInfo', imgInfo)
      saveImgInfo(this.space.id, imgInfo).then(() => {
        console.log('save finish !', new Date().getTime())
      })
    },
    // 上一步or下一步
    async checkHandler(status) {
      this.searchTag('')
      if (this.isEdit) {
        await this.saveImgInfo()
        status === 'up' ? this.previousImg() : this.nextImg('init')
      } else {
        status === 'up' ? this.previousImg() : this.nextImg()
      }
    },

    // 删除某个标记点
    deletePoint(index, item) {
      item.splice(index, 1)
      this.isEdit = true
      this.drawImg()
    },
    // 过滤跳转数据
    replaceSkipNumber(e) {
      this.skipNumber = this.skipNumber.replace(/[^\d]/g, '')
      if (e.code === 'Enter') {
        this.skipPageNumber()
      }
    },
    // 跳转到xx页
    skipPageNumber() {
      this.collectStatus = false
      if (Number(this.skipNumber) > 0 && Number(this.skipNumber) <= Number(this.annotationInfo.total)) {
        this.getImgInfo(this.skipNumber)
      } else {
        this.$message({
          showClose: true,
          message: '数字不应小于1或者大于照片总数',
          type: 'warning'
        })
      }
    },
    // 用户点击「多边形」这个多选框后,弹出提示框避免用户错误操作
    jumpHint() {
      if (this.isPolygon === 'polygon') {
        this.$message({
          showClose: true,
          message: '多边形的最后一个点和第一个点必须重合',
          type: 'info'
        })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.manual-annotation-detail {
  width: 100%;
  height: 100%;
  overflow: hidden;
  .detail-container {
    display: flex;
    background-color: #fff;
    .annotation-content {
      // width: 880px;
      padding: 20px 0px 0 0;
      border-right: 1px solid #e4e7ed;
      box-sizing: border-box;
      .annotation-check-box {
        display: flex;
        align-items: center;
        margin: 0 20px 10px 0px;
        .annotation-operate {
          display: flex;
          justify-content: center;
          align-items: center;
          transform: translateX(10%);
          width: calc(100% - 190px);
        }
        .oper-btn {
          width: 190px;
          text-align: right;
        }
        .annotation-operate-number {
          margin: 0px 5px 0 10px;
          font-size: 14px;
        }
        .annotation-operate-skip {
          margin: 0px 10px 0 0;
        }
        .input-skip {
          width: 35px;
        }
      }

      .annotation-canvas-container {
        width: 100%;
        height: 100%;
      }
      .annotation-canvas {
        // width: 880px;
        // height: 600px;
        // line-height: 600px;
        // text-align: center;
        display: flex;
        justify-content: center;
        align-items: center;
        background-color: #3c3838;
        position: relative;
        // float: left;
        canvas {
          // transform: translateY(50%);
          // margin-top: -50%;
        }
      }
    }
    .annotation-label {
      // width: calc(100% - 880px);
    }
    .annotation-title {
      padding: 0 20px 10px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e4e7ed;
    }
    .content-tags-search {
      padding: 10px 20px 20px 20px;
    }
    .label-list-container {
      height: calc(100vh - 265px);
      overflow: hidden;
      padding-top: 15px;
      .list-container-scroll {
        height: 100%;
        overflow: scroll;
      }
    }
    // 手风琴
    .label-list-item {
      width: calc(100% -2px);
      border: 1px solid #e4e7ed;
      border-radius: 3px;
      margin-bottom: 5px;
      .list-item-top {
        height: 36px;
        display: flex;
        padding: 0 5px;
        align-items: center;
        justify-content: space-between;
        .label-name {
          display: flex;
          align-items: center;
          margin-right: 5px;
          font-size: 14px;
          width: calc(100% - 80px);
          /deep/ .el-radio__label {
            display: none;
          }
          .label-tag-name {
            width: calc(100% - 10px);
            margin-left: 10px;
            color: #606266;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
        .label-checked {
          margin-right: 5px;
        }
        .label-expend {
          width: 70px;
          font-size: 13px;
          user-select: none;
          color: #656a72;
          cursor: pointer;
        }
      }
      .label-annotation-content {
        padding: 15px;
        .annotation-content-list {
          margin-top: 10px;
          font-size: 14px;
          line-height: 26px;
          color: #272727;
          overflow: hidden;
          .item {
            width: 100%;
            padding: 0;
            box-sizing: border-box;
            text-overflow: ellipsis;
            white-space: nowrap;
            overflow: hidden;
          }
          .item:hover {
            background-color: #eff4ff;
          }
          .del {
            display: inline-block;
            width: 16px;
            color: #ef4646;
            text-align: center;
            cursor: pointer;
          }
        }
      }
    }
  }
}
</style>

