<!--
 * @Description: 删除标签
 * @Version: 2.0
 * @Autor: liuhongbin
 * @Date: 2021-11-17 10:25:44
 * @LastEditors: liuhongbin
 * @LastEditTime: 2022-01-06 15:45:36
-->
<template>
  <el-dialog
    title="删除标签"
    width="400px"
    :visible="dialogVisible"
    @close="close"
    @create="deleteLabel"
  >
    <el-table
      ref="multipleTable"
      :data="tagsList"
      height="300px"
      border
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        width="55"
      >
      </el-table-column>
      <el-table-column
        label="标签名"
      >
        <template slot-scope="scope">{{ scope.row.name }}</template>
      </el-table-column>
    </el-table>
    <!-- footer -->
    <span
      slot="footer"
      class="dialog-footer"
    >
      <el-button
        size="mini"
        @click="close"
      >
        取 消
      </el-button>
      <el-button
        size="mini"
        type="primary"
        @click="deleteLabel"
      >
        确 定
      </el-button>
    </span>
  </el-dialog>
</template>

<script>
// import { get } from 'vuex-pathify';
import { deleteTag } from '@/api/image.service'

export default {
  name: 'DeleteLabel',
  props: {
    annotationId: { type: String, default: '' },
    tagsList: { type: Array, default: () => [] }
  },
  data() {
    return {
      multipleSelection: [],
      dialogVisible: false,
      space: {
        id: 'aa1ef62b-ac37-426d-9050-afd945bbeafc'
      }
    }
  },
  computed: {
    // ...get('space/*')
  },
  methods: {
    show() {
      this.dialogVisible = true
      console.log(this.tagsList)
    },
    close() {
      this.multipleSelection = []
      this.dialogVisible = false
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    deleteLabel() {
      if (this.multipleSelection.length > 0) {
        const delArr = this.multipleSelection.map(item => item.name)
        const params = {
          tags_name: delArr.join(','),
          force: 'False'
        }
        deleteTag(this.space.id, this.annotationId, params).then((res) => {
          if (res.data) {
            this.$confirm('此标签其他图片正在使用，是否继续删除？', '删除标签', {
              confirmButtonText: '确定',
              cancelButtonText: '取消',
              type: 'warning'
            }).then(() => {
              const paramsSub = {
                tags_name: delArr.join(','),
                force: 'True'
              }
              deleteTag(this.space.id, this.annotationId, paramsSub).then(() => {
                this.$emit('toGetTaskTagsList')
                this.close()
              })
            }).catch(() => {
              console.log('取消')
            })
          } else {
            this.$emit('toGetTaskTagsList')
            this.close()
          }
        })
      } else {
        this.$message({
          showClose: true,
          message: '请选择需要删除的标签',
          type: 'warning'
        })
      }
    }
  }
}
</script>

<style lang="scss">
.label-input {
  width: 520px !important;
}
</style>
